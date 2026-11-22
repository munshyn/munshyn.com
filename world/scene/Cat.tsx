'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { BoxGeometry, type Group, type InstancedMesh } from 'three'
import { useFrame } from '@react-three/fiber'
import { CapsuleCollider, RigidBody, useBeforePhysicsStep, useRapier, type RapierRigidBody } from '@react-three/rapier'
import type { Collider } from '@dimforge/rapier3d-compat'
import { content } from '@/content'
import { catModel } from '@/lib/voxel/models/cat'
import { nextCatState, pose, type CatState } from '../logic/catAnim'
import type { MoveIntent } from '../logic/input'
import { TOWN } from '../logic/layout'
import {
  CAMERA_YAW,
  HOP,
  needsRespawn,
  newWalkTo,
  shouldHop,
  velocityFor,
  walkToStatus,
  type WalkTo,
} from '../logic/movement'
import { toBatches, type Batch } from '../logic/voxelMesh'

const UNIT = new BoxGeometry(1, 1, 1)
const RADIUS = 0.3
const HALF = 0.25
/** capsule centre above the feet */
const FOOT = RADIUS + HALF
const GRAVITY = -20
/**
 * catModel(.., 0.5) is ~5.5 x 3 x 1.5 blocks, far larger than the 1.1-tall capsule the brief specifies.
 * This scales the rendered model so it fits the capsule (about 1.65 x 0.9 x 0.45 blocks).
 */
export const CAT_VISUAL_SCALE = 0.3

/** Imperative inputs. Task 6 replaces these refs with the game store (intent) and key handlers. */
export type CatControls = { jump: boolean; meow: boolean }

export type CatProps = {
  intentRef: MutableRefObject<MoveIntent>
  controlsRef?: MutableRefObject<CatControls>
  /** Called when a tap-to-walk finishes ('arrived') or times out ('blocked'); the owner should clear the intent. */
  onWalkEnd?: (why: 'arrived' | 'blocked') => void
  /** Written every physics step with the logical foot position [x, y, z]. */
  posRef?: MutableRefObject<[number, number, number]>
  /** Called at 10 Hz with the position rounded to 0.1 (Task 6: write this to the store). */
  onPos?: (p: [number, number, number]) => void
  /** Respawn point; Task 7 swaps in the last entered district's spawn. */
  spawn?: [number, number, number]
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

function BatchMesh({ batch }: { batch: Batch }) {
  const ref = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    m.instanceMatrix.set(batch.matrices)
    m.instanceMatrix.needsUpdate = true
  }, [batch])
  return (
    <instancedMesh ref={ref} args={[UNIT, undefined, batch.count]} frustumCulled={false}>
      {batch.glow ? (
        <meshLambertMaterial color={batch.color} emissive={batch.color} emissiveIntensity={1.2} toneMapped={false} />
      ) : (
        <meshLambertMaterial color={batch.color} />
      )}
    </instancedMesh>
  )
}

const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

export default function Cat({ intentRef, controlsRef, onWalkEnd, posRef, onPos, spawn = TOWN.spawn.rooftop }: CatProps) {
  const { world, rapier } = useRapier()
  const bodyRef = useRef<RapierRigidBody>(null)
  const colliderRef = useRef<Collider>(null)
  const facingRef = useRef<Group>(null)
  const partRefs = useRef<Partial<Record<PartId, Group | null>>>({})

  const parts = useMemo(() => {
    const voxels = catModel({ x: 0, y: 0, z: 0 }, 0.5, content.cats[0].coat)
    const by: Record<PartId, typeof voxels> = { body: [], head: [], tail: [], legFL: [], legFR: [], legBL: [], legBR: [] }
    for (const v of voxels) by[partOf(v)].push(v)
    return PART_ORDER.map((id) => ({ id, batches: toBatches(by[id]) }))
  }, [])

  const reduced = useRef(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    reduced.current = mq.matches
    const on = (e: MediaQueryListEvent) => (reduced.current = e.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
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
  })

  const controllerRef = useRef<ReturnType<typeof world.createCharacterController> | null>(null)
  useEffect(() => {
    const c = world.createCharacterController(0.01)
    c.setUp({ x: 0, y: 1, z: 0 })
    c.enableAutostep(0.5, 0.2, false)
    c.enableSnapToGround(0.3)
    c.setSlideEnabled(true)
    controllerRef.current = c
    return () => {
      controllerRef.current = null
      world.removeCharacterController(c)
    }
  }, [world])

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
    const intent = intentRef.current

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
        onWalkEnd?.(st)
        if (intentRef.current === intent) intentRef.current = null
      }
    } else {
      s.walk = null
      s.walkSrc = null
    }

    const live = intentRef.current
    const [vx, vz] = velocityFor(live, [s.pos[0], s.pos[2]], CAMERA_YAW)
    const moving = vx !== 0 || vz !== 0

    // auto-hop: probe the ground a little ahead of us
    const jump = controlsRef?.current.jump ?? false
    if (controlsRef) controlsRef.current.jump = false
    if (s.grounded) {
      let hop = jump
      if (!hop && moving) {
        const l = Math.hypot(vx, vz)
        const foot = s.pos[1] - FOOT
        const oy = foot + HOP.maxStep + 0.3
        const ray = new rapier.Ray({ x: s.pos[0] + (vx / l) * HOP.probe, y: oy, z: s.pos[2] + (vz / l) * HOP.probe }, { x: 0, y: -1, z: 0 })
        const hit = world.castRay(ray, HOP.maxStep + 0.6, true, undefined, undefined, col, rb)
        hop = shouldHop(hit ? oy - hit.timeOfImpact : null, foot, true)
      }
      if (hop) {
        s.vy = HOP.impulse
        s.grounded = false
      }
    }

    s.vy = s.grounded && s.vy <= 0 ? -1 : s.vy + GRAVITY * dt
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

    if (needsRespawn(s.pos[1] - FOOT)) {
      s.pos = [spawn[0], spawn[1] + FOOT + 0.05, spawn[2]]
      s.vy = 0
      s.speed = 0
      s.heading = 0
      s.walk = null
      s.walkSrc = null
      if (intentRef.current && 'walkTo' in intentRef.current) intentRef.current = null
    }
    rb.setNextKinematicTranslation({ x: s.pos[0], y: s.pos[1], z: s.pos[2] })
    if (posRef) posRef.current = [s.pos[0], s.pos[1] - FOOT, s.pos[2]]
  })

  useFrame((_, delta) => {
    const s = sim.current
    const dt = Math.min(delta, 0.1)
    s.t += dt
    const wantMeow = controlsRef?.current.meow ?? false
    if (wantMeow) {
      s.meowT = 0.8
      if (controlsRef) controlsRef.current.meow = false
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
    const p = pose(s.state, s.t, reduced.current)
    const set = (id: PartId, a: number) => {
      const g = partRefs.current[id]
      if (g) g.rotation.z = a
    }
    set('body', p.body)
    set('head', p.head)
    set('tail', p.tail)
    set('legFL', p.legs[0])
    set('legFR', p.legs[1])
    set('legBL', p.legs[2])
    set('legBR', p.legs[3])
    const tail = partRefs.current.tail
    if (tail) tail.rotation.y = reduced.current ? 0 : Math.sin(s.t * 2.2) * 0.25 * (s.state === 'sleep' ? 0.2 : 1)

    // 10 Hz position for the store and the e2e hook
    s.posTick += dt
    if (s.posTick >= 0.1) {
      s.posTick -= 0.1
      const r = (n: number) => Math.round(n * 10) / 10
      const q: [number, number, number] = [r(s.pos[0]), r(s.pos[1] - FOOT), r(s.pos[2])]
      document.getElementById('game-root')?.setAttribute('data-cat', q.join(','))
      onPos?.(q)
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
  const meshes = (id: PartId) =>
    parts.find((p) => p.id === id)!.batches.map((b, i) => <BatchMesh key={`${b.color}${b.glow}${i}`} batch={b} />)
  const inner = (id: PartId) => <group position={[-PIVOT[id][0], -PIVOT[id][1], -PIVOT[id][2]]}>{meshes(id)}</group>
  const part = (id: PartId) => (
    <group key={id} position={rel(id)} ref={(g) => void (partRefs.current[id] = g)}>
      {inner(id)}
    </group>
  )

  return (
    <RigidBody
      ref={bodyRef}
      type="kinematicPosition"
      colliders={false}
      position={[spawn[0], spawn[1] + FOOT, spawn[2]]}
      canSleep={false}
    >
      <CapsuleCollider ref={colliderRef} args={[HALF, RADIUS]} />
      <group ref={facingRef}>
        {/* model centre (model units) -> capsule centre, feet at -FOOT */}
        <group scale={sc} position={[-bp[0] * sc, -FOOT, -bp[2] * sc]}>
          <group position={bp} ref={(g) => void (partRefs.current.body = g)}>
            <group position={[-bp[0], -bp[1], -bp[2]]}>{meshes('body')}</group>
            {part('head')}
            {part('tail')}
            {part('legFL')}
            {part('legFR')}
            {part('legBL')}
            {part('legBR')}
          </group>
        </group>
      </group>
    </RigidBody>
  )
}
