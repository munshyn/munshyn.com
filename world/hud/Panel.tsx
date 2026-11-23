'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Keycap } from '@/components/ui/Keycap'

const SWIPE_CLOSE_PX = 60
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Modal sign panel. Desktop: a card on the right. Mobile: a bottom sheet that also closes on a
 * downward swipe of the grab handle (one pointer, 60px). Focus goes to the heading on open and
 * back to #game-root on close; Esc closes (listener exists only while the panel is mounted).
 */
export function Panel({
  title,
  eyebrow,
  isMobile,
  onClose,
  children,
}: {
  title: string
  eyebrow?: string
  isMobile: boolean
  onClose: () => void
  children?: ReactNode
}) {
  const headingId = useId()
  const dialog = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  })
  const swipe = useRef<{ id: number; y: number } | null>(null)

  useEffect(() => {
    heading.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeRef.current()
      } else if (e.key === 'Tab' && dialog.current) {
        const items = [...dialog.current.querySelectorAll<HTMLElement>(FOCUSABLE)]
        if (!items.length) return
        const first = items[0]
        const last = items[items.length - 1]
        const active = document.activeElement
        if (e.shiftKey && (active === first || active === heading.current)) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && active === last) {
          e.preventDefault()
          first.focus()
        } else if (!dialog.current.contains(active)) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.getElementById('game-root')?.focus({ preventScroll: true })
    }
  }, [])

  const grab = isMobile
    ? {
        onPointerDown: (e: React.PointerEvent) => {
          if (swipe.current) return // one pointer only
          swipe.current = { id: e.pointerId, y: e.clientY }
          try {
            e.currentTarget.setPointerCapture(e.pointerId)
          } catch {
            /* synthetic pointers may not be capturable */
          }
        },
        onPointerMove: (e: React.PointerEvent) => {
          const s = swipe.current
          if (!s || e.pointerId !== s.id) return
          if (e.clientY - s.y >= SWIPE_CLOSE_PX) {
            swipe.current = null
            closeRef.current()
          }
        },
        onPointerUp: (e: React.PointerEvent) => {
          if (swipe.current?.id === e.pointerId) swipe.current = null
        },
        onPointerCancel: (e: React.PointerEvent) => {
          if (swipe.current?.id === e.pointerId) swipe.current = null
        },
      }
    : {}

  return (
    <div
      ref={dialog}
      data-hud
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
      className={`sign bevel${isMobile ? ' sheet' : ''}`}
    >
      {isMobile && (
        <div data-testid="sheet-grab" className="sheet-grab" {...grab}>
          <span aria-hidden="true" className="sheet-handle" />
        </div>
      )}
      <button type="button" className="sign-close" onClick={onClose}>
        Close
        {!isMobile && (
          <span aria-hidden="true">
            <Keycap>Esc</Keycap>
          </span>
        )}
      </button>
      {eyebrow && <div className="where">{eyebrow}</div>}
      <h2 id={headingId} ref={heading} tabIndex={-1} className="sign-title">
        {title}
      </h2>
      <div className="sign-body">{children}</div>
    </div>
  )
}
