'use client'

import { Suspense, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { TOWN } from './logic/layout'
import Cat from './scene/Cat'
import Sky from './scene/Sky'
import { TempFollow, useTempKeyboard } from './scene/TempHarness'
import Town from './scene/Town'

/** Dev/E2E only: ?spawn=x,z puts the cat on the street at that spot. Task 9 generalises this. */
function devSpawn(): [number, number, number] | undefined {
  if (typeof window === 'undefined') return undefined
  if (process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_E2E !== '1') return undefined
  const m = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(new URLSearchParams(window.location.search).get('spawn') ?? '')
  if (!m) return undefined
  const x = Number(m[1])
  const z = Number(m[2])
  if (!Number.isFinite(x) || !Number.isFinite(z)) return undefined
  const c = (v: number, max: number) => Math.min(max - 0.5, Math.max(0.5, v))
  return [c(x, TOWN.size.x), 0, c(z, TOWN.size.z)]
}

export default function Game({ onReady }: { onReady?: () => void }) {
  const [lanterns, setLanterns] = useState<[number, number, number][]>([])
  // TEMP (Task 5): keyboard + follow camera; Task 6 replaces with store intent and the camera rig.
  const { intentRef, controlsRef } = useTempKeyboard()
  const [spawn] = useState(() => devSpawn() ?? TOWN.spawn.rooftop)
  const posRef = useRef<[number, number, number]>([...spawn])
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ fov: 40, near: 0.1, far: 1000 }}
      style={{ position: 'absolute', inset: 0 }}
      onCreated={() => onReady?.()}
    >
      <TempFollow posRef={posRef} />
      <Sky lanterns={lanterns.slice(0, 8)} high />
      <Suspense fallback={null}>
        {/* World gravity applies to dynamic bodies only; the cat's kinematic controller uses CAT_GRAVITY. */}
        <Physics gravity={[0, -24, 0]}>
          <Town onLanterns={setLanterns} />
          <Cat intentRef={intentRef} controlsRef={controlsRef} posRef={posRef} spawn={spawn} />
        </Physics>
      </Suspense>
    </Canvas>
  )
}
