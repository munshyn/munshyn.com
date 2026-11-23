'use client'

import { Suspense, useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react'
import type { Group } from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { Bloom, EffectComposer, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { Physics } from '@react-three/rapier'
import { TOWN } from './logic/layout'
import { devHooksEnabled, parseDevParams } from './logic/dev'
import {
  createDeclineGate,
  initialQuality,
  monitorArmed,
  qualityConfig,
  resolveQuality,
  type Quality,
} from './logic/quality'
import { useGame } from './store'
import Cat from './scene/Cat'
import { CAMERA, CameraRig } from './scene/CameraRig'
import { Picker, type PickFn } from './scene/Picker'
import { TapTarget } from './scene/TapTarget'
import { Interactables } from './scene/Interactables'
import { CatScreenProbe } from './scene/CatScreenProbe'
import { Hud } from './hud/Hud'
import { useFastTravel } from './useFastTravel'
import { useGameInput } from './useGameInput'
import Sky from './scene/Sky'
import Town from './scene/Town'

/**
 * Dev/E2E only: reports renderer.info.render.calls for one whole frame (shadow, scene and bloom
 * passes included) once the cat exists. autoReset is off so the count spans every render pass.
 */
function PerfProbe() {
  const gl = useThree((t) => t.gl)
  const frames = useRef(0)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability -- renderer stats are a mutable three.js object
    gl.info.autoReset = false
    return () => {
      gl.info.autoReset = true
    }
  }, [gl])
  useFrame(() => {
    // runs first each frame (priority -1): the counters hold the previous frame's passes
    const root = document.getElementById('game-root')
    if (!root?.hasAttribute('data-cat')) return
    if (++frames.current === 12) {
      const calls = gl.info.render.calls
      root.setAttribute('data-draw-calls', String(calls))
      console.info(`[perf] draw calls: ${calls}`)
    }
    gl.info.reset()
  }, -1)
  return null
}

/**
 * Frame-rate monitor, mounted only after load: it waits for the cat and 60 rendered frames (so wasm
 * init, shader compiles and the town build never count), then demotes after two declines in a row.
 * `devFps` (?fps=N, dev/E2E only) feeds the same gate with two simulated declines.
 */
function GatedMonitor({ onDemote, devFps, catRef }: { onDemote: () => void; devFps?: number; catRef: MutableRefObject<Group | null> }) {
  const frames = useRef(0)
  const [armed, setArmed] = useState(false)
  const gate = useRef(createDeclineGate(2))
  useFrame(() => {
    if (armed) return
    frames.current += 1
    if (monitorArmed(!!catRef.current, frames.current)) setArmed(true)
  })
  const decline = useCallback(() => {
    if (gate.current.decline()) onDemote()
  }, [onDemote])
  useEffect(() => {
    if (!armed || devFps === undefined || devFps >= 50) return
    const t = setTimeout(() => {
      decline()
      decline()
    }, 500)
    return () => clearTimeout(t)
  }, [armed, devFps, decline])
  if (!armed) return null
  return <PerformanceMonitor onDecline={decline} onIncline={() => gate.current.incline()} />
}

function detectQuality(): Quality {
  const nav = navigator as Navigator & { deviceMemory?: number }
  return initialQuality({
    deviceMemory: nav.deviceMemory,
    hardwareConcurrency: nav.hardwareConcurrency,
    isMobile: window.matchMedia('(pointer: coarse)').matches,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  })
}

export default function Game({ onReady, onFail }: { onReady?: () => void; onFail?: () => void }) {
  const [lanterns, setLanterns] = useState<[number, number, number][]>([])
  const [dev] = useState(() => parseDevParams(window.location.search))
  const [spawn] = useState(() => dev.spawn ?? TOWN.spawn.rooftop)
  const [isMobile] = useState(() => window.matchMedia('(pointer: coarse)').matches)
  const [detected, setDetected] = useState<Quality>(() => dev.quality ?? detectQuality())
  const setting = useGame((g) => g.settings.quality)
  const quality = resolveQuality(setting, detected)
  const cfg = qualityConfig(quality, isMobile)
  const decline = useCallback(() => setDetected('low'), [])
  useEffect(() => {
    useGame.getState().setQuality(quality)
    document.getElementById('game-root')?.setAttribute('data-quality', quality)
  }, [quality])
  const lostTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(lostTimer.current), [])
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
        dpr={cfg.dpr}
        shadows={cfg.shadows ? 'percentage' : false}
        camera={{ fov: CAMERA.fov, near: 0.1, far: 1000 }}
        gl={{ stencil: true, preserveDrawingBuffer: devHooksEnabled() }}
        style={{ position: 'absolute', inset: 0 }}
        onCreated={({ gl }) => {
          // a lost context that does not come back leaves a dead canvas: fall back to the message
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault()
            clearTimeout(lostTimer.current)
            lostTimer.current = setTimeout(() => onFail?.(), 2000)
          })
          gl.domElement.addEventListener('webglcontextrestored', () => clearTimeout(lostTimer.current))
          onReady?.()
        }}
      >
        {dev.quality === undefined && <GatedMonitor onDemote={decline} devFps={dev.fps} catRef={catRef} />}
        <CameraRig catRef={catRef} />
        <Picker pickRef={pickRef} catRef={catRef} />
        <CatScreenProbe />
        <Sky lanterns={lanterns} pointLights={cfg.pointLights} shadowMap={cfg.shadowMap} catRef={catRef} />
        <Suspense fallback={null}>
          {/* World gravity applies to dynamic bodies only; the cat's kinematic controller uses CAT_GRAVITY. */}
          <Physics gravity={[0, -24, 0]}>
            <Town onLanterns={setLanterns} />
            <Cat jumpRef={jumpRef} catRef={catRef} teleportRef={teleportRef} spawn={spawn} />
          </Physics>
          <Interactables />
          <TapTarget />
        </Suspense>
        {cfg.bloom && (
          <EffectComposer stencilBuffer>
            <Bloom luminanceThreshold={0.9} intensity={0.6} mipmapBlur />
            {/* the composer renders offscreen, so renderer tone mapping needs repeating as the last pass */}
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          </EffectComposer>
        )}
        {devHooksEnabled() && <PerfProbe />}
      </Canvas>
      {/* Fast-travel fade: opacity is driven by useFastTravel. */}
      <div
        ref={fade}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-ink"
        style={{ opacity: 0 }}
      />
      <Hud />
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
