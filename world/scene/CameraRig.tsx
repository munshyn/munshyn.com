'use client'

import { useEffect, useRef, type MutableRefObject } from 'react'
import { Box3, Vector3, type Group, type Material, type Mesh, type Object3D } from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { occludingGroups, type Aabb } from '../logic/occluders'
import { CAMERA_YAW } from '../logic/movement'
import { useGame } from '../store'

/** Perspective used by the Canvas; see CameraRig for how the offset is built. */
export const CAMERA = { fov: 30, pitchDeg: 40, distance: 34, lookHeight: 0.6 }
const FADE_OPACITY = 0.25
const CHECK_MS = 100

type Entry = { box: Aabb; materials: Material[]; opacity: number; target: number }

function collect(root: Object3D): Map<string, Entry> {
  const out = new Map<string, Entry>()
  const tmp = new Box3()
  root.traverse((o) => {
    if (!o.name.startsWith('building:')) return
    tmp.makeEmpty().expandByObject(o)
    if (tmp.isEmpty()) return
    const materials = new Set<Material>()
    o.traverse((c) => {
      const m = (c as Mesh).material
      if (Array.isArray(m)) m.forEach((x) => materials.add(x))
      else if (m) materials.add(m)
    })
    out.set(o.name, {
      box: { min: tmp.min.toArray(), max: tmp.max.toArray() },
      materials: [...materials],
      opacity: 1,
      target: 1,
    })
  })
  return out
}

function setOpacity(e: Entry, v: number) {
  e.opacity = v
  const faded = v < 0.999
  for (const m of e.materials) {
    if (m.transparent !== faded) {
      m.transparent = faded
      m.depthWrite = !faded
      m.needsUpdate = true
    }
    m.opacity = v
  }
}

/**
 * Fixed-yaw follow camera. It tracks the cat's interpolated render position (the cat group's world
 * position), eases toward it (instantly under reduced motion), and fades building groups that sit
 * between the camera and the cat.
 */
export function CameraRig({ catRef }: { catRef: MutableRefObject<Group | null> }) {
  const scene = useThree((s) => s.scene)
  const focus = useRef(new Vector3())
  const started = useRef(false)
  const entries = useRef<Map<string, Entry>>(new Map())
  const sinceCheck = useRef(0)
  const reduced = useRef(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    reduced.current = mq.matches
    const on = (e: MediaQueryListEvent) => (reduced.current = e.matches)
    mq.addEventListener('change', on)
    return () => {
      mq.removeEventListener('change', on)
      // leave the town opaque if the rig unmounts mid-fade
      entries.current.forEach((e) => setOpacity(e, 1))
    }
  }, [])

  const pos = useRef(new Vector3())
  useFrame(({ camera }, delta) => {
    const cat = catRef.current
    if (!cat) return
    const dt = Math.min(delta, 0.1)
    cat.getWorldPosition(pos.current)
    // the group sits at the capsule centre; aim a little above the feet
    const fy = pos.current.y - 0.55 + CAMERA.lookHeight
    const tx = pos.current.x
    const tz = pos.current.z
    const instant = !started.current || reduced.current || useGame.getState().settings.reducedMotion
    started.current = true
    if (instant) focus.current.set(tx, fy, tz)
    else {
      const k = Math.min(1, 6 * dt)
      focus.current.x += (tx - focus.current.x) * k
      focus.current.y += (fy - focus.current.y) * k
      focus.current.z += (tz - focus.current.z) * k
    }
    const pitch = (CAMERA.pitchDeg * Math.PI) / 180
    const d = CAMERA.distance
    const f = focus.current
    camera.position.set(
      f.x + Math.sin(CAMERA_YAW) * Math.cos(pitch) * d,
      f.y + Math.sin(pitch) * d,
      f.z + Math.cos(CAMERA_YAW) * Math.cos(pitch) * d,
    )
    camera.lookAt(f)

    // cutaway: re-test every 100ms, then ease opacities every frame
    sinceCheck.current += dt * 1000
    if (sinceCheck.current >= CHECK_MS) {
      sinceCheck.current = 0
      if (entries.current.size === 0) entries.current = collect(scene)
      const boxes: Record<string, Aabb> = {}
      entries.current.forEach((e, k) => (boxes[k] = e.box))
      const hit = new Set(
        occludingGroups(camera.position.toArray(), [pos.current.x, pos.current.y, pos.current.z], boxes),
      )
      // A building the cat stands on (inside its footprint) never fades: the cat is on its roof.
      const { x, z } = pos.current
      const under = (b: Aabb) => x > b.min[0] - 0.3 && x < b.max[0] + 0.3 && z > b.min[2] - 0.3 && z < b.max[2] + 0.3
      entries.current.forEach((e, k) => (e.target = hit.has(k) && !under(e.box) ? FADE_OPACITY : 1))
    }
    entries.current.forEach((e) => {
      if (e.opacity === e.target) return
      const next = instant ? e.target : e.opacity + Math.sign(e.target - e.opacity) * Math.min(Math.abs(e.target - e.opacity), dt * 5)
      setOpacity(e, next)
    })
  })
  return null
}
