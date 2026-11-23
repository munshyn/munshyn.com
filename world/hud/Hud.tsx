'use client'

import { useEffect, useState } from 'react'
import { content } from '@/content'
import { shouldIgnoreKey } from '../logic/input'
import { useGame } from '../store'
import { useReducedMotion } from '../logic/motion'
import { useCatScreenPos } from './catScreen'
import { ControlsCard } from './ControlsCard'
import { Hotbar } from './Hotbar'
import { Nameplate } from './Nameplate'
import { openPanel } from './open'
import { Prompt } from './Prompt'
import { Settings } from './Settings'
import { Toast } from './Toast'
import { useIsTouch } from './useTouch'
import { ContactPanel } from './panels/ContactPanel'
import { IntroPanel } from './panels/IntroPanel'
import { ProjectPanel } from './panels/ProjectPanel'
import { SignpostPanel } from './panels/SignpostPanel'
import { SkillPanel } from './panels/SkillPanel'
import { Keycap } from '@/components/ui/Keycap'

function PanelHost({ isMobile }: { isMobile: boolean }) {
  const panel = useGame((s) => s.panel)
  if (!panel) return null
  switch (panel.kind) {
    case 'settings':
      return <Settings isMobile={isMobile} />
    case 'intro':
      return <IntroPanel />
    case 'signpost':
      return <SignpostPanel />
    case 'contact':
      return <ContactPanel />
    case 'skill': {
      const skill = content.skills.find((s) => s.name === panel.key)
      return skill ? <SkillPanel key={panel.key} skill={skill} /> : null
    }
    case 'project': {
      const project = content.projects.find((p) => p.slug === panel.key)
      return project ? <ProjectPanel key={panel.key} project={project} /> : null
    }
  }
}

/** Floats above the cat on touch; only this small component re-renders at the 10 Hz projection rate. */
function PromptHost({ isMobile }: { isMobile: boolean }) {
  const screen = useCatScreenPos()
  const panelOpen = useGame((s) => !!s.panel)
  if (panelOpen) return null
  return <Prompt isMobile={isMobile} screen={screen} />
}

export function Hud() {
  const isMobile = useIsTouch()
  const reduced = useReducedMotion()
  const [mapOpen, setMapOpen] = useState(false)

  // R opens the résumé (the keycap on the button); same focus rules as the game keys
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'KeyR' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      if (shouldIgnoreKey(e.target) || useGame.getState().panel) return
      window.location.assign('/resume')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // the mobile map grid closes when a panel opens, on Esc, and on a tap outside it
  useEffect(() => {
    if (!mapOpen) return
    const close = () => setMapOpen(false)
    const unsub = useGame.subscribe((st, prev) => {
      if (st.panel && !prev.panel) close()
    })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    const onDown = (e: Event) => {
      if (!(e.target as Element | null)?.closest?.('.hotgrid, .hud-chip')) close()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown, true)
    return () => {
      unsub()
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown, true)
    }
  }, [mapOpen])

  return (
    <div className="hud" data-reduced={reduced ? 'true' : 'false'} data-testid="hud">
      <Nameplate isMobile={isMobile} mapOpen={mapOpen} onToggleMap={() => setMapOpen((o) => !o)} />
      <Hotbar isMobile={isMobile} open={mapOpen} onClose={() => setMapOpen(false)} />
      <Toast isMobile={isMobile} />
      <div data-hud className="topbtns">
        <a className="btn btn-stone hud-btn" href="/resume">
          Résumé
          {!isMobile && (
            <span aria-hidden="true">
              <Keycap>R</Keycap>
            </span>
          )}
        </a>
        <button type="button" className="btn hud-btn" onClick={() => openPanel({ kind: 'contact', key: 'contact' })}>
          Contact
        </button>
        <button
          type="button"
          className="btn btn-stone hud-btn hud-gear"
          aria-label="Settings"
          onClick={() => openPanel({ kind: 'settings' })}
        >
          <span aria-hidden="true">⚙</span>
        </button>
      </div>
      <PromptHost isMobile={isMobile} />
      <ControlsCard isMobile={isMobile} />
      <PanelHost isMobile={isMobile} />
    </div>
  )
}
