'use client'

import { useLayoutEffect, useMemo, useRef } from 'react'
import { BoxGeometry, type InstancedMesh } from 'three'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { content } from '@/content'
import { fillSlots } from '../logic/slots'
import { mergeColliders, type Batch } from '../logic/voxelMesh'
import { partsToBatches, townParts } from '../models/town'

const UNIT = new BoxGeometry(1, 1, 1)

function BatchMesh({ batch }: { batch: Batch }) {
  const ref = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    m.instanceMatrix.set(batch.matrices)
    m.instanceMatrix.needsUpdate = true
  }, [batch])
  return (
    <instancedMesh ref={ref} args={[UNIT, undefined, batch.count]} frustumCulled={false}>
      {batch.glow ? (
        <meshLambertMaterial color={batch.color} emissive={batch.color} emissiveIntensity={1.4} toneMapped={false} />
      ) : (
        <meshLambertMaterial color={batch.color} />
      )}
    </instancedMesh>
  )
}

/**
 * The whole town: one instanced mesh per (colour, glow) batch, one fixed body of merged box
 * colliders. Each building group is its own <group name="building:..."> so it can fade later.
 */
export default function Town({ onLanterns }: { onLanterns?: (p: [number, number, number][]) => void }) {
  const model = useMemo(() => {
    const parts = townParts(fillSlots(content).placed)
    const all = [...parts.ground, ...parts.rest, ...Object.values(parts.groups).flat()]
    const batches = partsToBatches(parts)
    const lanterns = all
      .filter((v) => v.cls === 'lantern')
      .map((v): [number, number, number] => [v.x + 0.5, v.z + 0.5, v.y + 0.5])
    return {
      shared: batches.filter((b) => !b.group),
      byGroup: Object.entries(
        batches.reduce<Record<string, Batch[]>>((m, b) => (b.group ? ((m[b.group] ??= []).push(b), m) : m), {}),
      ),
      colliders: mergeColliders(all),
      lanterns,
    }
  }, [])

  useLayoutEffect(() => onLanterns?.(model.lanterns), [model, onLanterns])

  return (
    <>
      {model.shared.map((b, i) => (
        <BatchMesh key={`${b.color}${b.glow}${i}`} batch={b} />
      ))}
      {model.byGroup.map(([id, list]) => (
        <group key={id} name={id}>
          {list.map((b, i) => (
            <BatchMesh key={`${b.color}${b.glow}${i}`} batch={b} />
          ))}
        </group>
      ))}
      <RigidBody type="fixed" colliders={false}>
        {model.colliders.map((c, i) => (
          <CuboidCollider key={i} args={c.half} position={c.center} />
        ))}
      </RigidBody>
    </>
  )
}
