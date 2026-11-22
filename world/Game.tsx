'use client'

import { Canvas } from '@react-three/fiber'

// Placeholder scene: later tasks build the town, the cat and the HUD on top.
export default function Game({ onReady }: { onReady?: () => void }) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 12, 12], fov: 45 }}
      style={{ position: 'absolute', inset: 0 }}
      onCreated={() => onReady?.()}
    >
      <color attach="background" args={['#1b1424']} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[8, 12, 6]} intensity={1.2} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#6e9a3e" />
      </mesh>
    </Canvas>
  )
}
