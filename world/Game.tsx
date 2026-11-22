'use client'

import { Suspense, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import Sky from './scene/Sky'
import Town from './scene/Town'

// Static camera framing the plaza; the follow camera replaces it in a later task.
function StaticCamera() {
  const camera = useThree((s) => s.camera)
  camera.position.set(24, 30, 52)
  camera.lookAt(24, 0, 20)
  return null
}

export default function Game({ onReady }: { onReady?: () => void }) {
  const [lanterns, setLanterns] = useState<[number, number, number][]>([])
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ fov: 40, near: 0.1, far: 1000 }}
      style={{ position: 'absolute', inset: 0 }}
      onCreated={() => onReady?.()}
    >
      <StaticCamera />
      <Sky lanterns={lanterns.slice(0, 8)} high />
      <Suspense fallback={null}>
        <Physics gravity={[0, -24, 0]}>
          <Town onLanterns={setLanterns} />
        </Physics>
      </Suspense>
    </Canvas>
  )
}
