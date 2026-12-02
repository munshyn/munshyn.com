'use client'

import { useEffect } from 'react'
import { Keycap } from '@/components/ui/Keycap'
import { useGame } from '../store'

export function ControlsCard({ isMobile }: { isMobile: boolean }) {
  const show = useGame((s) => s.settings.showControls)
  const setSettings = useGame((s) => s.setSettings)

  // on touch the card has done its job after the first drag or tap-to-walk
  useEffect(() => {
    if (!isMobile || !show) return
    return useGame.subscribe((st, prev) => {
      if (st.intent && st.intent !== prev.intent) st.setSettings({ showControls: false })
    })
  }, [isMobile, show])
  if (!show) return null
  return (
    <div data-hud className={`controls bevel${isMobile ? ' controls-touch' : ''}`}>
      {isMobile ? (
        <p>Drag to walk · tap to go there · tap signs to read</p>
      ) : (
        <>
          <span>
            <Keycap>W</Keycap>
            <Keycap>A</Keycap>
            <Keycap>S</Keycap>
            <Keycap>D</Keycap> walk <Keycap>Shift</Keycap> run
          </span>
          <span>
            <Keycap>Space</Keycap> jump <Keycap>E</Keycap> read <Keycap>M</Keycap> meow <Keycap>R</Keycap> my work
          </span>
        </>
      )}
      <button type="button" className="hud-link" onClick={() => setSettings({ showControls: false })}>
        Got it
      </button>
    </div>
  )
}
