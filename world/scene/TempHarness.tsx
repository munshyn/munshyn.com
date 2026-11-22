'use client'

/**
 * TEMPORARY (Task 5). Task 6 deletes this file: real input (keys + one-thumb touch) writes the
 * store's `intent`, the camera rig replaces TempFollow, and Cat reads intent from the store.
 */
import { useEffect, useRef, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { keysToIntent, type MoveIntent } from '../logic/input'
import { CAMERA_YAW } from '../logic/movement'
import type { CatControls } from './Cat'

export function useTempKeyboard() {
  const intentRef = useRef<MoveIntent>(null)
  const controlsRef = useRef<CatControls>({ jump: false, meow: false })
  useEffect(() => {
    const pressed = new Set<string>()
    const sync = () => (intentRef.current = keysToIntent(pressed))
    const down = (e: KeyboardEvent) => {
      if (e.code === 'Space') controlsRef.current.jump = true
      if (e.code === 'KeyE') controlsRef.current.meow = true
      pressed.add(e.code)
      sync()
    }
    const up = (e: KeyboardEvent) => {
      pressed.delete(e.code)
      sync()
    }
    const blur = () => {
      pressed.clear()
      sync()
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [])
  return { intentRef, controlsRef }
}

/** Plain follow camera at the shared yaw, about 40 degrees down. */
export function TempFollow({ posRef }: { posRef: MutableRefObject<[number, number, number]> }) {
  useFrame(({ camera }, dt) => {
    const [x, y, z] = posRef.current
    const d = 18
    const h = 15
    const k = 1 - Math.exp(-dt * 6)
    camera.position.x += (x + Math.sin(CAMERA_YAW) * d - camera.position.x) * k
    camera.position.y += (y + h - camera.position.y) * k
    camera.position.z += (z + Math.cos(CAMERA_YAW) * d - camera.position.z) * k
    camera.lookAt(x, y, z)
  })
  return null
}
