'use client'

import { useEffect, type MutableRefObject } from 'react'
import { Plane, Raycaster, Vector2, Vector3, type Group, type InstancedMesh, type Object3D } from 'three'
import { useThree } from '@react-three/fiber'
import { pulledBack } from '../logic/pick'
import { useGame, type PanelId } from '../store'

/** A surface hit more than this above the cat's level (a hop is 1 block) counts as a wall. */
const WALL_ABOVE = 1.05

export type Pick =
  | { type: 'cat' }
  | { type: 'sign'; panel: Exclude<PanelId, null> }
  | { type: 'ground'; x: number; z: number }
  | { type: 'none' }

export type PickFn = (clientX: number, clientY: number) => Pick

/** Within this many blocks of the cat, a tap counts as a tap on the cat (fingers are fat). */
const CAT_TAP_RADIUS = 1.1

/**
 * Registers a screen-to-world picker. Order: cat mesh, sign meshes (any object with
 * `userData.panel = { kind, key }`, added in Task 7), then the walkable plane at the cat's level.
 */
export function Picker({ pickRef, catRef }: { pickRef: MutableRefObject<PickFn | null>; catRef: MutableRefObject<Group | null> }) {
  const camera = useThree((s) => s.camera)
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)

  useEffect(() => {
    const ray = new Raycaster()
    const ndc = new Vector2()
    const hit = new Vector3()
    const catAt = new Vector3()
    const topOf = (o: Object3D): Object3D | null => {
      for (let n: Object3D | null = o; n; n = n.parent) if (n.userData?.panel) return n
      return null
    }
    pickRef.current = (cx, cy) => {
      const r = gl.domElement.getBoundingClientRect()
      ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(ndc, camera)

      const targets: Object3D[] = []
      const cat = catRef.current
      const inCat = (o: Object3D) => {
        for (let n: Object3D | null = o; n; n = n.parent) if (n === cat) return true
        return false
      }
      if (cat) targets.push(cat)
      scene.traverse((o) => {
        if (o.userData?.panel && !topOf(o.parent as Object3D)) targets.push(o)
        // town geometry: walls and props that a tap should not walk through
        else if ((o as InstancedMesh).isInstancedMesh && !inCat(o)) targets.push(o)
      })
      const first = ray.intersectObjects(targets, true)[0]
      // walkable plane: the cat's current level (ground or rooftop), never below 0
      const y = Math.max(0, Math.round(useGame.getState().catPos[1]))
      if (first) {
        if (inCat(first.object)) return { type: 'cat' }
        const sign = topOf(first.object)
        if (sign) return { type: 'sign', panel: sign.userData.panel as Exclude<PanelId, null> }
        // a wall or prop taller than a hop above the cat's level: walk up to it, not through it
        if (cat && first.point.y > y + WALL_ABOVE) {
          cat.getWorldPosition(catAt)
          const [x, z] = pulledBack([first.point.x, first.point.z], [catAt.x, catAt.z], 0.6)
          return { type: 'ground', x, z }
        }
      }
      if (!ray.ray.intersectPlane(new Plane(new Vector3(0, 1, 0), -y), hit)) return { type: 'none' }
      if (cat) {
        cat.getWorldPosition(catAt)
        if (Math.hypot(hit.x - catAt.x, hit.z - catAt.z) < CAT_TAP_RADIUS) return { type: 'cat' }
      }
      return { type: 'ground', x: hit.x, z: hit.z }
    }
    return () => {
      pickRef.current = null
    }
  }, [camera, gl, scene, pickRef, catRef])
  return null
}
