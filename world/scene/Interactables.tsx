'use client'

import { useEffect, useMemo } from 'react'
import { content } from '@/content'
import { track } from '../analytics'
import { districtAt } from '../logic/districts'
import { panelOf } from '../logic/pick'
import { fillSlots, interactPoint, LARGE_SLOT, nearestInteractable, SMALL_SLOT, type Placed } from '../logic/slots'
import { useGame } from '../store'

/** Prompt radius, measured from the item's interact point. Wider than the 1.6 default: shop fronts are 3 to 6 blocks wide. */
const PROMPT_RADIUS = 2.5

/** Invisible pick box (centre, size) around the part of an item you tap: sign band, plinth, post. */
function pickBox(p: Placed): { c: [number, number, number]; size: [number, number, number] } {
  const [x, y, z] = p.pos
  switch (p.kind) {
    case 'skill': {
      const s = p.size === 'large' ? LARGE_SLOT : SMALL_SLOT
      const band = p.size === 'large' ? 3 : 1
      // straddles the south face so it wins over the wall behind it
      return { c: [x, band + 0.5, z + s.z / 2], size: [s.x, 1.6, 0.8] }
    }
    case 'project':
      return { c: [x, 2, z], size: [3, 3, 3] }
    case 'contact':
      return { c: [Math.floor(x) + 0.5, y + 2, Math.floor(z) + 0.5], size: [1.6, 4, 1.6] }
    default:
      return { c: [Math.floor(x) + 0.5, y + 1.2, Math.floor(z) + 0.5], size: [1.6, 2.6, 1.6] }
  }
}

/**
 * Pointer targets for every sign (invisible, no draw cost: the Picker finds them by
 * `userData.panel`, and the input hook opens the panel and tracks it), plus the 10 Hz proximity
 * and district tracker. Also mirrors the open panel and district onto #game-root for e2e.
 */
export function Interactables() {
  const placed = useMemo(() => fillSlots(content).placed, [])
  // nearby/E use these copies, positioned at the spot the cat stands to use each item
  const prompts = useMemo(() => placed.map((p): Placed => ({ ...p, pos: interactPoint(p) })), [placed])

  useEffect(() => {
    const root = () => document.getElementById('game-root')
    const update = (pos: [number, number, number]) => {
      const g = useGame.getState()
      const near = nearestInteractable([pos[0], pos[2]], prompts, PROMPT_RADIUS)
      if (g.nearby !== near) g.setNearby(near)
      const d = districtAt(pos[0], pos[2])
      if (d && d !== g.district) {
        const first = g.district === null
        const { firstVisit } = g.enterDistrict(d)
        if (firstVisit) {
          track('district-enter', { district: d })
          // the district you start in is not a discovery
          if (first) useGame.getState().dismissToast()
        }
      }
    }
    const unsub = useGame.subscribe((st, prev) => {
      if (st.catPos !== prev.catPos) update(st.catPos)
      if (st.district !== prev.district) {
        if (st.district) root()?.setAttribute('data-district', st.district)
      }
      if (st.panel !== prev.panel) {
        const p = st.panel
        if (p && p.kind !== 'settings') root()?.setAttribute('data-panel', `${p.kind}:${p.key}`)
        else if (p) root()?.setAttribute('data-panel', 'settings')
        else root()?.removeAttribute('data-panel')
      }
    })
    update(useGame.getState().catPos)
    return unsub
  }, [prompts])

  return (
    <>
      {placed.map((p, i) => {
        const b = pickBox(p)
        return (
          <mesh key={i} visible={false} position={b.c} userData={{ panel: panelOf(p) }}>
            <boxGeometry args={b.size} />
          </mesh>
        )
      })}
    </>
  )
}
