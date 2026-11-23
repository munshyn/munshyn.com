'use client'

import { Suspense, useRef, useState } from 'react'
import type { Group } from 'three'
import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { TOWN } from './logic/layout'
import Cat from './scene/Cat'
import { CAMERA, CameraRig } from './scene/CameraRig'
import { Picker, type PickFn } from './scene/Picker'
import { TapTarget } from './scene/TapTarget'
import { Interactables } from './scene/Interactables'
import { useFastTravel } from './useFastTravel'
import { useGameInput } from './useGameInput'
import Sky from './scene/Sky'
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
  const [spawn] = useState(() => devSpawn() ?? TOWN.spawn.rooftop)
  const surface = useRef<HTMLDivElement>(null)
  const stick = useRef<HTMLDivElement>(null)
  const knob = useRef<HTMLDivElement>(null)
  const pickRef = useRef<PickFn | null>(null)
  const jumpRef = useRef(false)
  const catRef = useRef<Group | null>(null)
  const teleportRef = useRef<((p: [number, number, number]) => void) | null>(null)
  const fade = useRef<HTMLDivElement>(null)
  useGameInput({ surface, stick, knob, pickRef, jumpRef })
  useFastTravel(teleportRef, fade)
  return (
    <div ref={surface} className="absolute inset-0" style={{ touchAction: 'none', userSelect: 'none' }}>
      <Canvas
        dpr={[1, 2]}
        camera={{ fov: CAMERA.fov, near: 0.1, far: 1000 }}
        style={{ position: 'absolute', inset: 0 }}
        onCreated={() => onReady?.()}
      >
        <CameraRig catRef={catRef} />
        <Picker pickRef={pickRef} catRef={catRef} />
        <Sky lanterns={lanterns.slice(0, 8)} high />
        <Suspense fallback={null}>
          {/* World gravity applies to dynamic bodies only; the cat's kinematic controller uses CAT_GRAVITY. */}
          <Physics gravity={[0, -24, 0]}>
            <Town onLanterns={setLanterns} />
            <Cat jumpRef={jumpRef} catRef={catRef} teleportRef={teleportRef} spawn={spawn} />
          </Physics>
          <Interactables />
          <TapTarget />
        </Suspense>
      </Canvas>
      {/* Fast-travel fade: opacity is driven by useFastTravel. */}
      <div
        ref={fade}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-ink"
        style={{ opacity: 0 }}
      />
      {/* Placeholder for the Task 8 HUD (hotbar): pointers that start here never move the cat. */}
      <div data-hud data-testid="hud-zone" className="absolute inset-x-0 bottom-0 h-16" />
      {/* Floating thumb stick: decorative, positioned at the drag origin by useGameInput. */}
      <div
        ref={stick}
        aria-hidden="true"
        className="bevel pointer-events-none fixed left-0 top-0 hidden h-24 w-24 opacity-80"
      >
        <div ref={knob} className="absolute left-8 top-8 h-8 w-8 bg-lantern" />
      </div>
    </div>
  )
}
