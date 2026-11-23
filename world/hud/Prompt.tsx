'use client'

import type { CSSProperties } from 'react'
import { Keycap } from '@/components/ui/Keycap'
import type { Placed } from '../logic/slots'
import { useGame } from '../store'
import { openPlaced } from './open'

function label(p: Placed): string {
  switch (p.kind) {
    case 'skill':
      return `Read the ${p.skill.name} sign`
    case 'project':
      return `Read the ${p.project.title} sign`
    case 'intro':
      return 'Read the welcome sign'
    case 'signpost':
      return 'Read the signpost'
    case 'contact':
      return 'Read the contact sign'
  }
}

/** Floating "Read" prompt. Touch: anchored above the cat's projected screen point. Desktop: above the hotbar. */
export function Prompt({ isMobile, screen }: { isMobile: boolean; screen?: [number, number] | null }) {
  const nearby = useGame((s) => s.nearby)
  if (!nearby) return null
  const style: CSSProperties = isMobile
    ? screen
      ? { left: screen[0], top: screen[1], transform: 'translate(-50%, -100%)' }
      : { left: '50%', top: '42%', transform: 'translate(-50%, -100%)' }
    : {}
  return (
    <div data-hud className={`prompt-wrap ${isMobile ? 'prompt-float' : 'prompt-dock'}`} style={style}>
      <button type="button" className="prompt bevel" onClick={() => openPlaced(nearby)}>
        {!isMobile && (
          <span aria-hidden="true">
            <Keycap>E</Keycap>
          </span>
        )}
        <span>{label(nearby)}</span>
      </button>
    </div>
  )
}
