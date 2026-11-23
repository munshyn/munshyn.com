/**
 * Pure input logic: keyboard and one-thumb touch. No React/three imports;
 * `isHudTarget` is the only function that touches the DOM.
 *
 * Conventions
 * - Screen space: x right, y down. Screen "up" is dir [0, -1].
 * - Camera yaw (shared with the camera in Task 6): the camera sits at
 *   cat + (sin(yaw), h, cos(yaw)) * d and looks at the cat. On the ground
 *   plane (world x, world z), "away from camera" is (-sin(yaw), -cos(yaw)),
 *   and screen right is (cos(yaw), -sin(yaw)). At yaw 0: up = -z, right = +x.
 * - One thumb: nothing here needs a second touch id; other ids are ignored.
 */

export type MoveIntent =
  | { dir: [number, number]; run: boolean }
  | { walkTo: [number, number] }
  | null;

const has = (p: ReadonlySet<string>, ...codes: string[]) => codes.some((c) => p.has(c));

export function keysToIntent(pressed: ReadonlySet<string>): MoveIntent {
  const x = (has(pressed, 'KeyD', 'ArrowRight') ? 1 : 0) - (has(pressed, 'KeyA', 'ArrowLeft') ? 1 : 0);
  const y = (has(pressed, 'KeyS', 'ArrowDown') ? 1 : 0) - (has(pressed, 'KeyW', 'ArrowUp') ? 1 : 0);
  if (x === 0 && y === 0) return null;
  const l = Math.hypot(x, y);
  return { dir: [x / l, y / l], run: has(pressed, 'ShiftLeft', 'ShiftRight') };
}

export type TouchSample = { id: number; x: number; y: number; t: number };
export type Gesture =
  | { type: 'tap'; x: number; y: number }
  | { type: 'drag'; origin: [number, number]; current: [number, number] }
  | { type: 'none' };

const TAP_DIST = 10;
const TAP_MS = 250;

export function classifyTouch(start: TouchSample, now: TouchSample, ended: boolean): Gesture {
  if (now.id !== start.id) return { type: 'none' };
  const dist = Math.hypot(now.x - start.x, now.y - start.y);
  if (ended && dist < TAP_DIST && now.t - start.t < TAP_MS) return { type: 'tap', x: now.x, y: now.y };
  return { type: 'drag', origin: [start.x, start.y], current: [now.x, now.y] };
}

export function stickVector(
  origin: [number, number],
  current: [number, number],
  radius = 48,
): { dir: [number, number]; run: boolean } {
  const dx = current[0] - origin[0];
  const dy = current[1] - origin[1];
  const raw = Math.hypot(dx, dy);
  if (raw === 0) return { dir: [0, 0], run: false };
  const k = Math.min(raw, radius) / radius / raw;
  return { dir: [dx * k, dy * k], run: raw > radius * 1.25 };
}

export function screenDirToWorld(dir: [number, number], yawRad: number): [number, number] {
  const fx = -Math.sin(yawRad);
  const fz = -Math.cos(yawRad);
  const [dx, dy] = dir;
  // world = dx * right + (-dy) * forward, where right = (-fz, fx)
  return [-dx * fz - dy * fx, dx * fx - dy * fz];
}

export function isHudTarget(el: Element | null): boolean {
  return !!el?.closest('[data-hud]');
}

/** Keys that still drive the cat while focus sits on a plain HUD button (a clicked hotbar slot). Space and Enter stay with the button. */
const GAME_KEYS_OVER_BUTTON: ReadonlySet<string> = new Set([
  'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
  'ShiftLeft', 'ShiftRight', 'KeyE', 'KeyM', 'KeyR',
]);

/**
 * Keys typed into form controls, buttons, HUD or dialogs belong to them, not to the game.
 * Exception: with `code`, movement and action keys pass through a plain HUD button (never an
 * input, textarea, select, contenteditable or dialog), so a click on the hotbar does not kill WASD.
 */
export function shouldIgnoreKey(target: EventTarget | null, code?: string): boolean {
  const el = target as Element | null;
  if (!el || typeof el.closest !== 'function') return false;
  if (el.closest('a[href], input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="dialog"]')) return true;
  if (el.closest('button, [data-hud]')) {
    // only a plain button (inside the HUD or not) lets game keys through; the bare HUD container does not
    if (code !== undefined && GAME_KEYS_OVER_BUTTON.has(code) && el.closest('button')) return false;
    return true;
  }
  return false;
}
