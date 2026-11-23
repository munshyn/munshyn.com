'use client'

import { useEffect, type MutableRefObject, type RefObject } from 'react'
import { classifyTouch, isHudTarget, keysToIntent, shouldIgnoreKey, stickVector, type MoveIntent } from './logic/input'
import { track } from './analytics'
import { takeSwallowedTap } from './hud/open'
import { panelOf } from './logic/pick'
import type { PickFn } from './scene/Picker'
import { useGame, type PanelId } from './store'

const STICK_RADIUS = 48
/** A drag shorter than this from its origin produces no intent (finger jitter). */
const DEADZONE = 10

const isDir = (i: MoveIntent) => !!i && 'dir' in i

/** Open a sign's panel (also drops held input) and count it. */
function open(panel: Exclude<PanelId, null>) {
  useGame.getState().openPanel(panel)
  track('panel-open', { panel: panel.kind })
}

/**
 * Keyboard + one-thumb pointer input, all written to the store's `intent`.
 * - Exactly one pointer id is tracked; any other pointer is ignored (never cancelled).
 * - pointercancel / blur / hidden tab clear every held input.
 * - Pointer down on [data-hud] is ignored, so HUD taps never move the cat.
 */
export function useGameInput(opts: {
  surface: RefObject<HTMLElement | null>
  stick: RefObject<HTMLElement | null>
  knob: RefObject<HTMLElement | null>
  pickRef: MutableRefObject<PickFn | null>
  jumpRef: MutableRefObject<boolean>
}) {
  const { surface, stick, knob, pickRef, jumpRef } = opts
  useEffect(() => {
    const el = surface.current
    if (!el) return
    const pressed = new Set<string>()
    let active: { id: number; x: number; y: number; t: number; dragging: boolean } | null = null

    const showStick = (on: boolean, ox = 0, oy = 0, kx = 0, ky = 0) => {
      const s = stick.current
      const k = knob.current
      if (!s || !k) return
      s.style.display = on ? 'block' : 'none'
      if (on) {
        s.style.transform = `translate(${ox - STICK_RADIUS}px, ${oy - STICK_RADIUS}px)`
        k.style.transform = `translate(${kx}px, ${ky}px)`
      }
    }

    /** After a drag or key release: fall back to the keys, or stop if only a dir intent was live. */
    const settle = () => {
      const g = useGame.getState()
      if (g.panel) return
      const k = keysToIntent(pressed)
      if (k) g.setIntent(k)
      else if (isDir(g.intent)) g.setIntent(null)
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (shouldIgnoreKey(e.target, e.code)) return
      const g = useGame.getState()
      if (g.panel) return
      if (e.code === 'Space') {
        e.preventDefault()
        if (!e.repeat) jumpRef.current = true
        return
      }
      if (e.code === 'KeyM') {
        if (!e.repeat) g.meow()
        return
      }
      if (e.code === 'KeyE' || e.code === 'Enter') {
        if (!e.repeat && g.nearby) open(panelOf(g.nearby))
        return
      }
      pressed.add(e.code)
      if (active?.dragging) return // the thumb owns the intent while dragging
      const k = keysToIntent(pressed)
      if (k) g.setIntent(k)
    }
    const onKeyUp = (e: KeyboardEvent) => {
      pressed.delete(e.code) // always, so a key released over a HUD control cannot stick
      if (!active?.dragging) settle() // settle is safe anywhere: it only stops key-driven intents
    }

    const clearAll = () => {
      pressed.clear()
      active = null
      showStick(false)
      useGame.getState().setIntent(null)
    }

    const onDown = (e: PointerEvent) => {
      if (active) return // one thumb: ignore extra pointers, do not cancel the first
      if (isHudTarget(e.target as Element | null)) return
      if (e.pointerType === 'mouse' && e.button !== 0) return
      // the tap that just closed the map grid was already spent on closing it
      if (takeSwallowedTap(e)) return
      const gs = useGame.getState()
      if (gs.panel) {
        // tap (or click) outside an open panel closes it and is consumed: no walk, no sign
        if (!(e.target as Element | null)?.closest?.('[role="dialog"]')) gs.closePanel()
        return
      }
      active = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, dragging: false }
      try {
        el.setPointerCapture(e.pointerId)
      } catch {
        /* synthetic pointers may not be capturable */
      }
    }
    const onMove = (e: PointerEvent) => {
      if (!active || e.pointerId !== active.id) return
      const dist = Math.hypot(e.clientX - active.x, e.clientY - active.y)
      if (dist < DEADZONE) {
        if (active.dragging) {
          // back inside the deadzone: idle, stick stays at its origin
          showStick(true, active.x, active.y, 0, 0)
          if (isDir(useGame.getState().intent)) useGame.getState().setIntent(null)
        }
        return
      }
      active.dragging = true
      const v = stickVector([active.x, active.y], [e.clientX, e.clientY], STICK_RADIUS)
      useGame.getState().setIntent({ dir: v.dir, run: v.run })
      showStick(true, active.x, active.y, v.dir[0] * STICK_RADIUS, v.dir[1] * STICK_RADIUS)
    }
    const onUp = (e: PointerEvent) => {
      if (!active || e.pointerId !== active.id) return
      const start = { id: active.id, x: active.x, y: active.y, t: active.t }
      const g = classifyTouch(start, { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp }, true)
      const wasDragging = active.dragging
      active = null
      showStick(false)
      try {
        el.releasePointerCapture(e.pointerId)
      } catch {
        /* already released */
      }
      if (g.type === 'tap') {
        const p = pickRef.current?.(g.x, g.y)
        const gs = useGame.getState()
        if (p?.type === 'cat') gs.meow()
        else if (p?.type === 'sign') open(p.panel)
        else if (p?.type === 'ground') gs.setIntent({ walkTo: [p.x, p.z] }) // fresh object per tap
      } else if (wasDragging) settle()
    }
    const onCancel = (e: PointerEvent) => {
      if (!active || e.pointerId !== active.id) return
      active = null
      showStick(false)
      settle() // held keys keep working; only the thumb is dropped
    }
    // focus moving into a control (button, HUD, dialog, input) hands the keyboard to it: a key held
    // across the focus change must not keep walking the cat, nor come back on the next key-up
    const onFocusIn = (e: FocusEvent) => {
      if (!shouldIgnoreKey(e.target)) return
      pressed.clear()
      if (!active?.dragging) settle()
    }
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') clearAll()
    }

    // a panel opening drops held keys so they cannot walk the cat behind it
    const unsub = useGame.subscribe((st, prev) => {
      if (st.panel && !prev.panel) {
        pressed.clear()
        if (active) {
          active = null
          showStick(false)
        }
      }
    })
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', clearAll)
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('visibilitychange', onVisibility)
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onCancel)
    return () => {
      unsub()
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', clearAll)
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('visibilitychange', onVisibility)
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onCancel)
      clearAll()
    }
  }, [surface, stick, knob, pickRef, jumpRef])
}
