'use client'

import { useEffect } from 'react'
import { Vector3 } from 'three'
import { useThree } from '@react-three/fiber'
import { setCatScreen } from '../hud/catScreen'
import { useGame } from '../store'

const HEAD = 1.3
const INTERVAL_MS = 100

/**
 * Projects the cat (just above its head) to CSS pixels at most 10 times a second, and only while
 * something is nearby, so the touch prompt can float over the cat without per-frame React renders.
 */
export function CatScreenProbe() {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  useEffect(() => {
    const v = new Vector3()
    const tick = () => {
      const g = useGame.getState()
      if (!g.nearby) return setCatScreen(null)
      camera.updateMatrixWorld()
      v.set(g.catPos[0], g.catPos[1] + HEAD, g.catPos[2]).project(camera)
      if (v.z > 1) return setCatScreen(null)
      setCatScreen([Math.round((v.x * 0.5 + 0.5) * size.width), Math.round((-v.y * 0.5 + 0.5) * size.height)])
    }
    tick()
    const id = setInterval(tick, INTERVAL_MS)
    return () => clearInterval(id)
  }, [camera, size])
  return null
}
