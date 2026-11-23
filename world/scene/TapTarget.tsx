'use client'

import { useMemo, useRef } from 'react'
import type { Mesh } from 'three'
import { useFrame } from '@react-three/fiber'
import { useGame } from '../store'
import { reducedMotionNow } from '../logic/motion'

/** A small pulsing block on the tap-to-walk destination; hidden when no walk-to is active. */
export function TapTarget() {
  const walkTo = useGame((s) => (s.intent && 'walkTo' in s.intent ? s.intent.walkTo : null))
  // the plane the tap was resolved on is the cat's level when the tap happened
  const y = useMemo(() => (walkTo ? Math.max(0, Math.round(useGame.getState().catPos[1])) : 0), [walkTo])
  const ref = useRef<Mesh>(null)
  useFrame(({ clock }) => {
    const m = ref.current
    if (!m) return
    const reduced = reducedMotionNow()
    const k = reduced ? 1 : 0.75 + Math.sin(clock.elapsedTime * 7) * 0.2
    m.scale.setScalar(k)
  })
  if (!walkTo) return null
  return (
    <mesh ref={ref} position={[walkTo[0], y + 0.2, walkTo[1]]}>
      <boxGeometry args={[0.4, 0.4, 0.4]} />
      <meshBasicMaterial color="#F2B84B" toneMapped={false} />
    </mesh>
  )
}
