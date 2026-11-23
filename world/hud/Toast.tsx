'use client'

import { useEffect } from 'react'
import { DISTRICTS } from '../logic/districts'
import { useGame } from '../store'
import { openPanel } from './open'

const PHASE2 = DISTRICTS.filter((d) => d.phase === 2)
const TOAST_MS = 4500

/** "New place found". The live region stays mounted so screen readers announce changes. */
export function Toast({ isMobile = false }: { isMobile?: boolean }) {
  const toast = useGame((s) => s.toast)
  const seen = useGame((s) => PHASE2.filter((d) => s.visited.includes(d.id)).length)
  const dismiss = useGame((s) => s.dismissToast)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(dismiss, TOAST_MS)
    return () => clearTimeout(t)
  }, [toast, dismiss])

  return (
    <div role="status" aria-live="polite" className={`toast-wrap${isMobile ? ' toast-mobile' : ''}`}>
      {toast && (
        <div data-hud className="toast bevel">
          <div className="item-slot toast-item" aria-hidden="true">
            <span className="toast-count">{seen}</span>
          </div>
          <div>
            <b>{toast.title}</b>
            <span>{toast.body}</span>
            {toast.action === 'contact' && (
              <button
                type="button"
                className="hud-link toast-action"
                onClick={() => {
                  dismiss()
                  openPanel({ kind: 'contact', key: 'contact' })
                }}
              >
                Contact
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
