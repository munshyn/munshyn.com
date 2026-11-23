'use client'

import { content } from '@/content'
import { DISTRICTS } from '../logic/districts'
import { useGame } from '../store'

const PHASE2 = DISTRICTS.filter((d) => d.phase === 2)

export function Nameplate({
  isMobile,
  mapOpen = false,
  onToggleMap,
}: {
  isMobile: boolean
  mapOpen?: boolean
  onToggleMap?: () => void
}) {
  const visited = useGame((s) => s.visited)
  const seen = PHASE2.filter((d) => visited.includes(d.id)).length
  if (isMobile) {
    return (
      <button
        type="button"
        data-hud
        className="hud-chip bevel"
        aria-expanded={mapOpen}
        aria-label={`Map, ${seen} of ${PHASE2.length} places found`}
        onClick={onToggleMap}
      >
        <span aria-hidden="true" className="hud-chip-label">
          {mapOpen ? 'Map ▴' : 'Map ▾'}
        </span>
        <span aria-hidden="true">{`${seen} / ${PHASE2.length}`}</span>
      </button>
    )
  }
  return (
    <div data-hud className="nameplate bevel">
      <b>{content.profile.shortName}</b>
      <small>{content.profile.role}</small>
    </div>
  )
}
