import { track } from '../analytics'
import type { DistrictId } from '../logic/districts'
import { panelOf } from '../logic/pick'
import type { Placed } from '../logic/slots'
import { useGame, type PanelId } from '../store'

/** HUD-side twin of the input hook's open path: opens the panel and counts it exactly once. */
export function openPanel(panel: Exclude<PanelId, null>) {
  useGame.getState().openPanel(panel)
  track('panel-open', { panel: panel.kind })
}

export const openPlaced = (p: Placed) => openPanel(panelOf(p))

/** Hand the keyboard back to the game after a HUD button was clicked (focus would otherwise swallow keys). */
export function focusGame() {
  document.getElementById('game-root')?.focus({ preventScroll: true })
}

/** Fast travel from the HUD: any open panel closes first so the overlay never sits over a dialog. */
export function travel(id: DistrictId) {
  const g = useGame.getState()
  g.closePanel()
  g.requestTravel(id)
  focusGame()
}

let noticeTimer: ReturnType<typeof setTimeout> | undefined
/** Polite screen-reader announcement (cleared after a moment so the same text can be announced again). */
export function announce(text: string) {
  clearTimeout(noticeTimer)
  useGame.getState().setNotice(text)
  noticeTimer = setTimeout(() => useGame.getState().setNotice(null), 1500)
}

/** A click on a hotbar slot that is not found yet: say so, and keep the keyboard with the game. */
export function lockedSlotClicked() {
  announce('Not found yet')
  focusGame()
}

/**
 * One-shot: the pointerdown that closed the mobile map grid must not also walk the cat or open a
 * sign. The HUD marks that exact event; the input hook asks about the same event object.
 */
let swallowed: Event | null = null
export function swallowTap(e: Event) {
  swallowed = e
}
export function takeSwallowedTap(e: Event): boolean {
  const hit = swallowed === e
  swallowed = null
  return hit
}
