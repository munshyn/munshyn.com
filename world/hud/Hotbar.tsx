'use client'

import { content } from '@/content'
import { DISTRICTS, hotbarDistricts, type District } from '../logic/districts'
import { useGame } from '../store'
import { lockedSlotClicked, travel } from './open'

function Slot({ d, isMobile, onPick }: { d: District; isMobile: boolean; onPick: (d: District) => void }) {
  const visited = useGame((s) => s.visited.includes(d.id))
  const current = useGame((s) => s.district === d.id)
  const later = d.phase === 3
  const locked = !later && !visited
  return (
    <button
      type="button"
      data-hud
      className={`slot${current ? ' on' : ''}${isMobile ? ' slot-labelled' : ''}`}
      aria-label={later ? `${d.name} (opens later)` : d.name}
      aria-current={current ? 'location' : undefined}
      aria-disabled={locked || undefined}
      disabled={later}
      title={d.name}
      onClick={() => {
        if (later) return
        if (locked) lockedSlotClicked()
        else onPick(d)
      }}
      data-state={later ? 'later' : visited ? 'visited' : 'unseen'}
    >
      <span className="slot-block" aria-hidden="true" style={{ background: d.color }}>
        {d.glyph}
      </span>
      {later && (
        <span className="slot-later" aria-hidden="true">
          Later
        </span>
      )}
      {visited && !later && (
        <span className="tick" aria-hidden="true">
          ✓
        </span>
      )}
      {isMobile && (
        <span className="slot-name" aria-hidden="true">
          {d.name}
        </span>
      )}
    </button>
  )
}

/** Desktop: a bar of 8 slots. Mobile: nothing until the chip opens a grid. */
export function Hotbar({ isMobile, open = false, onClose }: { isMobile: boolean; open?: boolean; onClose?: () => void }) {
  const current = useGame((s) => s.district)
  const slots = hotbarDistricts(content)
  if (isMobile && !open) return null
  const pick = (d: District) => {
    travel(d.id)
    onClose?.()
  }
  if (isMobile) {
    return (
      <div data-hud className="hotgrid bevel" role="group" aria-label="Fast travel">
        {slots.map((d) => (
          <Slot key={d.id} d={d} isMobile onPick={pick} />
        ))}
      </div>
    )
  }
  const label = DISTRICTS.find((d) => d.id === current)?.name
  return (
    <div className="hotwrap">
      {label && (
        <div className="hotlabel" aria-hidden="true">
          {label}
        </div>
      )}
      <div data-hud className="hotbar bevel" role="group" aria-label="Fast travel">
        {slots.map((d) => (
          <Slot key={d.id} d={d} isMobile={false} onPick={pick} />
        ))}
      </div>
    </div>
  )
}
