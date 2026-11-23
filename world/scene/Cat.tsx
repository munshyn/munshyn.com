'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { BoxGeometry, type Group, type InstancedMesh } from 'three'
import { useFrame } from '@react-three/fiber'
import { CapsuleCollider, RigidBody, useBeforePhysicsStep, useRapier, type RapierRigidBody } from '@react-three/rapier'
import type { Collider } from '@dimforge/rapier3d-compat'
import { content } from '@/content'
import { useGame } from '../store'
import { catModel } from '@/lib/voxel/models/cat'
import { nextCatState, pose, type CatState } from '../logic/catAnim'
import { TOWN } from '../logic/layout'
import {
  CAMERA_YAW,
  CAT_GRAVITY,
  HOP,
  needsRespawn,
  newWalkTo,
  shouldHop,
  velocityFor,
  walkToStatus,
  type WalkTo,
} from '../logic/movement'
import { toBatches, type Batch } from '../logic/voxelMesh'
import { makeXrayMaterial } from './xray'
import { MergedBatches } from './MergedBatches'
import { reducedMotionNow } from '../logic/motion'
import { devHooksEnabled } from '../logic/dev'

const UNIT = new BoxGeometry(1, 1, 1)
const RADIUS = 0.3
const HALF = 0.25
/** capsule centre above the feet */
const FOOT = RADIUS + HALF
/**
 * catModel(.., 0.5) is ~5.5 x 3 x 1.5 blocks, far larger than the 1.1-tall capsule the brief specifies.
 * This scales the rendered model (about 2.5 x 1.35 x 0.7 blocks at 0.45) so the cat reads on screen;
 * the capsule stays small so it fits doorways and stairs, so head and tail may overhang slightly.
 */
export const CAT_VISUAL_SCALE = 0.45

export type CatProps = {
  /** Set true to request a Space hop; the controller clears it. */
  jumpRef?: MutableRefObject<boolean>
  /** The rendered (interpolated) cat group; the camera and tap picking read its world position. */
  catRef?: MutableRefObject<Group | null>
  /** Where the cat first appears. Respawns go to the last entered district's spawn. */
  spawn?: [number, number, number]
  /** Filled with an imperative teleport used by fast travel. */
  teleportRef?: MutableRefObject<((p: [number, number, number]) => void) | null>
}

type PartId = 'body' | 'head' | 'tail' | 'legFL' | 'legFR' | 'legBL' | 'legBR'
// three-space pivots (x forward, y up, z across), model units before CAT_VISUAL_SCALE
const PIVOT: Record<PartId, [number, number, number]> = {
  body: [1.25, 1.0, 0.75],
  head: [2.5, 1.25, 0.75],
  tail: [0, 1.25, 0.75],
  legFL: [2.25, 0.5, 0.25],
  legFR: [2.25, 0.5, 1.25],
  legBL: [0.25, 0.5, 0.25],
  legBR: [0.25, 0.5, 1.25],
}
const PART_ORDER: PartId[] = ['body', 'head', 'tail', 'legFL', 'legFR', 'legBL', 'legBR']

function partOf(v: { x: number; y: number; z: number }): PartId {
  const i = Math.round(v.x * 2)
  const j = Math.round(v.y * 2)
  const k = Math.round(v.z * 2)
  if (i < 0) return 'tail'
  if (k === 0) return `leg${i >= 4 ? 'F' : 'B'}${j === 0 ? 'L' : 'R'}` as PartId
  if (i >= 5) return 'head'
  return 'body'
}

function BatchMesh({ batch, xray = false }: { batch: Batch; xray?: boolean }) {
  const ref = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    m.instanceMatrix.set(batch.matrices)
    m.instanceMatrix.needsUpdate = true
  }, [batch])
  return (
    <instancedMesh
      ref={ref}
      args={[UNIT, undefined, batch.count]}
      frustumCulled={false}
      material={xray ? XRAY : undefined}
      renderOrder={xray ? 10 : 0}
      castShadow={!xray}
    >
      {xray ? null : batch.glow ? (
        <meshLambertMaterial color={batch.color} emissive={batch.color} emissiveIntensity={1.2} toneMapped={false} />
      ) : (
        <meshLambertMaterial color={batch.color} />
      )}
    </instancedMesh>
  )
}

/** One flat material shared by every x-ray mesh. */
const XRAY = makeXrayMaterial()
const HOOKS = devHooksEnabled()
// e2e/dev only: lets a test switch the silhouette off and diff canvas pixels to prove where it draws
if (HOOKS && typeof window !== 'undefined') (window as unknown as { __xray?: typeof XRAY }).__xray = XRAY

const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

export default function Cat({ jumpRef, catRef, teleportRef, spawn = TOWN.spawn.rooftop }: CatProps) {
  const { world, rapier } = useRapier()
  const bodyRef = useRef<RapierRigidBody>(null)
  const colliderRef = useRef<Collider>(null)
  const facingRef = useRef<Group>(null)
  const partRefs = useRef<Partial<Record<PartId, Group | null>>>({})
  const xrayRefs = useRef<Partial<Record<PartId, Group | null>>>({})

  const parts = useMemo(() => {
    const voxels = catModel({ x: 0, y: 0, z: 0 }, 0.5, content.cats[0].coat)
    const by: Record<PartId, typeof voxels> = { body: [], head: [], tail: [], legFL: [], legFR: [], legBL: [], legBR: [] }
    for (const v of voxels) by[partOf(v)].push(v)
    return PART_ORDER.map((id) => {
      const batches = toBatches(by[id])
      // x-ray draws each part as ONE mesh regardless of colour
      const count = batches.reduce((n, b) => n + b.count, 0)
      const matrices = new Float32Array(count * 16)
      let o = 0
      for (const b of batches) {
        matrices.set(b.matrices.subarray(0, b.count * 16), o)
        o += b.count * 16
      }
      const merged = { ...batches[0], count, matrices, glow: false } as Batch
      return { id, batches, xray: count > 0 ? [merged] : [] }
    })
  }, [])

  const sim = useRef({
    pos: [spawn[0], spawn[1] + FOOT, spawn[2]] as [number, number, number],
    vy: 0,
    grounded: false,
    speed: 0,
    heading: 0,
    walk: null as WalkTo | null,
    walkSrc: null as [number, number] | null,
    idleFor: 0,
    state: 'idle' as CatState,
    meowT: 0,
    t: 0,
    simT: 0,
    airFor: 0,
    posTick: 0,
    meowSeen: useGame.getState().meowAt,
  })

  const controllerRef = useRef<ReturnType<typeof world.createCharacterController> | null>(null)
  // one downward probe ray per controller, mutated in place: nothing is allocated per physics step
  const hopRay = useRef<InstanceType<typeof rapier.Ray> | null>(null)
  useEffect(() => {
    const c = world.createCharacterController(0.01)
    c.setUp({ x: 0, y: 1, z: 0 })
    c.enableAutostep(0.5, 0.2, false)
    c.enableSnapToGround(0.3)
    c.setSlideEnabled(true)
    controllerRef.current = c
    hopRay.current = new rapier.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: -1, z: 0 })
    return () => {
      controllerRef.current = null
      hopRay.current = null
      world.removeCharacterController(c)
    }
  }, [world, rapier])

  /** Put the cat on a spawn point: clears vertical velocity, walk-to state and heading. */
  const teleport = (to: [number, number, number]) => {
    const s = sim.current
    s.pos = [to[0], to[1] + FOOT + 0.05, to[2]]
    s.vy = 0
    s.grounded = false
    s.speed = 0
    s.heading = 0
    s.walk = null
    s.walkSrc = null
    const g = useGame.getState()
    if (g.intent && 'walkTo' in g.intent) g.setIntent(null)
    const rb = bodyRef.current
    if (rb) {
      rb.setTranslation({ x: s.pos[0], y: s.pos[1], z: s.pos[2] }, true)
      rb.setNextKinematicTranslation({ x: s.pos[0], y: s.pos[1], z: s.pos[2] })
    }
  }
  useEffect(() => {
    if (!teleportRef) return
    // teleport only touches refs and the store, so the first render's closure stays valid
    teleportRef.current = teleport
    return () => {
      teleportRef.current = null
    }
  }, [teleportRef])

  // Fixed-step movement, so it matches Rapier's own stepping and the body's render interpolation.
  useBeforePhysicsStep((w) => {
    const rb = bodyRef.current
    const col = colliderRef.current
    const controller = controllerRef.current
    if (!rb || !col || !controller) return
    const dt = w.timestep
    const s = sim.current
    // simulated time: stops with the physics step (hidden tabs), unlike performance.now()
    s.simT += dt
    const now = s.simT * 1000
    const store = useGame.getState()
    const intent = store.intent

    // tap-to-walk bookkeeping
    if (intent && 'walkTo' in intent) {
      if (s.walkSrc !== intent.walkTo) {
        s.walkSrc = intent.walkTo
        s.walk = newWalkTo(intent.walkTo, [s.pos[0], s.pos[2]], now)
      }
      const st = walkToStatus(s.walk!, [s.pos[0], s.pos[2]], now)
      if (st !== 'walking') {
        s.walk = null
        s.walkSrc = null
        if (useGame.getState().intent === intent) useGame.getState().setIntent(null)
      }
    } else {
      s.walk = null
      s.walkSrc = null
    }

    const live = useGame.getState().intent
    const [vx, vz] = velocityFor(live, [s.pos[0], s.pos[2]], CAMERA_YAW)
    const moving = vx !== 0 || vz !== 0

    // auto-hop: probe the ground a little ahead of us
    const jump = jumpRef?.current ?? false
    if (jumpRef) jumpRef.current = false
    if (s.grounded) {
      let hop = jump
      if (!hop && moving) {
        const l = Math.hypot(vx, vz)
        const foot = s.pos[1] - FOOT
        const oy = foot + HOP.maxStep + 0.3
        const ray = hopRay.current!
        ray.origin.x = s.pos[0] + (vx / l) * HOP.probe
        ray.origin.y = oy
        ray.origin.z = s.pos[2] + (vz / l) * HOP.probe
        const hit = world.castRay(ray, HOP.maxStep + 0.6, true, undefined, undefined, col, rb)
        hop = shouldHop(hit ? oy - hit.timeOfImpact : null, foot, true)
      }
      if (hop) {
        s.vy = HOP.impulse
        s.grounded = false
      }
    }

    s.vy = s.grounded && s.vy <= 0 ? -1 : s.vy + CAT_GRAVITY * dt
    const desired = { x: vx * dt, y: s.vy * dt, z: vz * dt }
    controller.computeColliderMovement(col, desired)
    const m = controller.computedMovement()
    s.pos[0] += m.x
    s.pos[1] += m.y
    s.pos[2] += m.z
    s.grounded = controller.computedGrounded()
    if (s.grounded && s.vy < 0) s.vy = 0
    if (m.y < desired.y - 1e-4 && s.vy > 0) s.vy = 0 // bumped a ceiling
    s.speed = Math.hypot(m.x, m.z) / dt
    if (moving) s.heading = Math.atan2(vz, vx)

    if (needsRespawn(s.pos[1] - FOOT)) teleport(TOWN.spawn[useGame.getState().district ?? 'rooftop'])
    rb.setNextKinematicTranslation({ x: s.pos[0], y: s.pos[1], z: s.pos[2] })
  })

  useFrame((_, delta) => {
    const s = sim.current
    const dt = Math.min(delta, 0.1)
    s.t += dt
    const meowAt = useGame.getState().meowAt
    if (meowAt !== s.meowSeen) {
      s.meowSeen = meowAt
      s.meowT = 0.8
    }
    s.meowT = Math.max(0, s.meowT - dt)
    s.idleFor = s.speed < 0.2 && s.grounded ? s.idleFor + dt : 0
    s.airFor = s.grounded ? 0 : s.airFor + dt
    s.state = nextCatState(s.state, { speed: s.speed, grounded: s.grounded || s.airFor < 0.08, idleFor: s.idleFor, meow: s.meowT > 0 })

    // face the velocity with a shortest-arc ease; the model faces three +x, so yaw = -heading
    const f = facingRef.current
    if (f) {
      const target = -s.heading
      const d = wrapAngle(target - f.rotation.y)
      f.rotation.y = wrapAngle(f.rotation.y + d * Math.min(1, dt * 12))
    }
    const p = pose(s.state, s.t, reducedMotionNow())
    const set = (id: PartId, a: number) => {
      for (const refs of [partRefs, xrayRefs]) {
        const g = refs.current[id]
        if (g) g.rotation.z = a
      }
    }
    set('body', p.body)
    set('head', p.head)
    set('tail', p.tail)
    set('legFL', p.legs[0])
    set('legFR', p.legs[1])
    set('legBL', p.legs[2])
    set('legBR', p.legs[3])
    const tailY = reducedMotionNow() ? 0 : Math.sin(s.t * 2.2) * 0.25 * (s.state === 'sleep' ? 0.2 : 1)
    for (const refs of [partRefs, xrayRefs]) {
      const tail = refs.current.tail
      if (tail) tail.rotation.y = tailY
    }

    // 10 Hz position for the store and the e2e hook
    s.posTick += dt
    if (s.posTick >= 0.1) {
      s.posTick -= 0.1
      const r = (n: number) => Math.round(n * 10) / 10
      const q: [number, number, number] = [r(s.pos[0]), r(s.pos[1] - FOOT), r(s.pos[2])]
      const root = document.getElementById('game-root')
      if (HOOKS) {
        // e2e/dev hooks only; the HUD reads the store, never these attributes
        root?.setAttribute('data-cat', q.join(','))
        // unrounded height for the stair-climb e2e (rounded data-cat is too coarse for a 0.95 threshold)
        root?.setAttribute('data-cat-y', String(s.pos[1] - FOOT))
      }
      useGame.getState().setCatPos(q)
    }
  })

  // Nested pivots: body carries everything (head, tail, legs) so pitching the body moves them together.
  const sc = CAT_VISUAL_SCALE
  const bp = PIVOT.body
  const rel = (id: PartId): [number, number, number] => [
    PIVOT[id][0] - bp[0],
    PIVOT[id][1] - bp[1],
    PIVOT[id][2] - bp[2],
  ]
  const tree = (xray: boolean) => {
    const refs = xray ? xrayRefs : partRefs
    const meshes = (id: PartId) => {
      const p = parts.find((q) => q.id === id)!
      return xray ? (
        p.xray.map((b, i) => <BatchMesh key={i} batch={b} xray />)
      ) : (
        <MergedBatches batches={p.batches} stencil />
      )
    }
    const part = (id: PartId) => (
      <group key={id} position={rel(id)} ref={(g) => void (refs.current[id] = g)}>
        <group position={[-PIVOT[id][0], -PIVOT[id][1], -PIVOT[id][2]]}>{meshes(id)}</group>
      </group>
    )
    return (
      <group scale={sc} position={[-bp[0] * sc, -FOOT, -bp[2] * sc]}>
        <group position={bp} ref={(g) => void (refs.current.body = g)}>
          <group position={[-bp[0], -bp[1], -bp[2]]}>{meshes('body')}</group>
          {part('head')}
          {part('tail')}
          {part('legFL')}
          {part('legFR')}
          {part('legBL')}
          {part('legBR')}
        </group>
      </group>
    )
  }

  return (
    <RigidBody
      ref={bodyRef}
      type="kinematicPosition"
      colliders={false}
      position={[spawn[0], spawn[1] + FOOT, spawn[2]]}
      canSleep={false}
    >
      <CapsuleCollider ref={colliderRef} args={[HALF, RADIUS]} />
      <group
        ref={(g) => {
          facingRef.current = g
          if (catRef) catRef.current = g
        }}
      >
        {/* model centre (model units) -> capsule centre, feet at -FOOT */}
        {tree(false)}
        {/* x-ray silhouette: visible only where the cat is hidden behind something */}
        {tree(true)}
      </group>
    </RigidBody>
  )
}
