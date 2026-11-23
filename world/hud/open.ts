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

/** Fast travel from the HUD: any open panel closes first so the overlay never sits over a dialog. */
export function travel(id: DistrictId) {
  const g = useGame.getState()
  g.closePanel()
  g.requestTravel(id)
}
