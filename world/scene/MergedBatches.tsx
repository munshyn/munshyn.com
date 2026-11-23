'use client'

import { useLayoutEffect, useMemo, useRef } from 'react'
import { BoxGeometry, Color, InstancedBufferAttribute, type InstancedMesh } from 'three'
import type { Batch } from '../logic/voxelMesh'
import { CAT_STENCIL_MARK } from './xray'

const UNIT = new BoxGeometry(1, 1, 1)
/** Glow blocks are unlit and pushed past 1.0 so they sit above the bloom threshold on High. */
const GLOW_BOOST = 1.4

type Merged = { count: number; matrices: Float32Array; colors: Float32Array }

function merge(batches: Batch[]): Merged | null {
  const count = batches.reduce((n, b) => n + b.count, 0)
  if (count === 0) return null
  const matrices = new Float32Array(count * 16)
  const colors = new Float32Array(count * 3)
  const c = new Color()
  let m = 0
  let k = 0
  for (const b of batches) {
    matrices.set(b.matrices.subarray(0, b.count * 16), m)
    m += b.count * 16
    c.set(b.color)
    if (b.glow) c.multiplyScalar(GLOW_BOOST)
    for (let i = 0; i < b.count; i++, k += 3) {
      colors[k] = c.r
      colors[k + 1] = c.g
      colors[k + 2] = c.b
    }
  }
  return { count, matrices, colors }
}

function ColouredMesh({ data, glow, stencil }: { data: Merged; glow: boolean; stencil: boolean }) {
  const ref = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    m.instanceMatrix.set(data.matrices)
    m.instanceMatrix.needsUpdate = true
    m.instanceColor = new InstancedBufferAttribute(data.colors, 3)
  }, [data])
  return (
    <instancedMesh ref={ref} args={[UNIT, undefined, data.count]} frustumCulled={false} castShadow receiveShadow>
      {glow ? <meshBasicMaterial toneMapped={false} {...(stencil ? CAT_STENCIL_MARK : {})} /> : <meshLambertMaterial {...(stencil ? CAT_STENCIL_MARK : {})} />}
    </instancedMesh>
  )
}

/**
 * Draws any number of colour batches as at most two instanced meshes (lit and glowing), with the
 * colour carried per instance. This is what keeps the starting view under the draw-call budget.
 */
export function MergedBatches({ batches, stencil = false }: { batches: Batch[]; stencil?: boolean }) {
  const { lit, glow } = useMemo(
    () => ({ lit: merge(batches.filter((b) => !b.glow)), glow: merge(batches.filter((b) => b.glow)) }),
    [batches],
  )
  return (
    <>
      {lit && <ColouredMesh data={lit} glow={false} stencil={stencil} />}
      {glow && <ColouredMesh data={glow} glow stencil={stencil} />}
    </>
  )
}
