'use client'

import { useLayoutEffect, useMemo } from 'react'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { content } from '@/content'
import { fillSlots } from '../logic/slots'
import { MergedBatches } from './MergedBatches'
import { mergeColliders, type Batch } from '../logic/voxelMesh'
import { partsToBatches, townParts } from '../models/town'

/**
 * The whole town: two instanced meshes (lit, glow) per building group with per-instance colour, one fixed body of merged box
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
      <MergedBatches batches={model.shared} />
      {model.byGroup.map(([id, list]) => (
        <group key={id} name={id}>
          <MergedBatches batches={list} />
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
