import { describe, it, expect } from 'vitest';
import {
  keysToIntent,
  classifyTouch,
  stickVector,
  screenDirToWorld,
  isHudTarget,
  shouldIgnoreKey,
  type TouchSample,
} from '@/world/logic/input';

const len = (v: [number, number]) => Math.hypot(v[0], v[1]);
const s = (x: number, y: number, t: number, id = 1): TouchSample => ({ id, x, y, t });

describe('keysToIntent', () => {
  it('W is up-screen', () => {
    expect(keysToIntent(new Set(['KeyW']))).toEqual({ dir: [0, -1], run: false });
  });
  it('normalises diagonals', () => {
    const i = keysToIntent(new Set(['KeyW', 'KeyD']));
    expect(i && 'dir' in i && i.dir[0]).toBeCloseTo(0.7071, 4);
    expect(i && 'dir' in i && i.dir[1]).toBeCloseTo(-0.7071, 4);
  });
  it('opposing keys cancel to null', () => {
    expect(keysToIntent(new Set(['KeyW', 'KeyS']))).toBeNull();
    expect(keysToIntent(new Set())).toBeNull();
  });
  it('shift runs', () => {
    expect(keysToIntent(new Set(['ArrowLeft', 'ShiftLeft']))).toEqual({ dir: [-1, 0], run: true });
  });
});

describe('keysToIntent (mixed keys)', () => {
  it('W + ArrowUp is still unit length', () => {
    const i = keysToIntent(new Set(['KeyW', 'ArrowUp']));
    expect(i).toEqual({ dir: [0, -1], run: false });
  });
  it('A + ArrowRight cancel', () => {
    expect(keysToIntent(new Set(['KeyA', 'ArrowRight']))).toBeNull();
  });
  it('Shift alone is not a move', () => {
    expect(keysToIntent(new Set(['ShiftLeft']))).toBeNull();
  });
});

describe('classifyTouch boundaries', () => {
  it('exactly 10px is a drag, 9.99px is a tap', () => {
    expect(classifyTouch(s(0, 0, 0), s(10, 0, 100), true).type).toBe('drag');
    expect(classifyTouch(s(0, 0, 0), s(9.99, 0, 100), true).type).toBe('tap');
  });
  it('249ms is a tap, exactly 250ms is a drag', () => {
    expect(classifyTouch(s(0, 0, 0), s(1, 0, 249), true).type).toBe('tap');
    expect(classifyTouch(s(0, 0, 0), s(1, 0, 250), true).type).toBe('drag');
  });
  it('another id is ignored even when ended', () => {
    expect(classifyTouch(s(0, 0, 0, 1), s(1, 0, 50, 2), true)).toEqual({ type: 'none' });
  });
});

describe('classifyTouch', () => {
  it('short quick ended touch is a tap', () => {
    expect(classifyTouch(s(0, 0, 0), s(3, 4, 120), true)).toEqual({ type: 'tap', x: 3, y: 4 });
  });
  it('12px is a drag', () => {
    expect(classifyTouch(s(0, 0, 0), s(12, 0, 100), true).type).toBe('drag');
  });
  it('long press is not a tap', () => {
    expect(classifyTouch(s(0, 0, 0), s(3, 0, 400), true).type).toBe('drag');
  });
  it('never a tap while not ended', () => {
    expect(classifyTouch(s(0, 0, 0), s(2, 0, 50), false).type).not.toBe('tap');
  });
  it('ignores other touch ids (one thumb)', () => {
    expect(classifyTouch(s(0, 0, 0, 1), s(50, 0, 50, 2), false)).toEqual({ type: 'none' });
  });
});

describe('stickVector', () => {
  it('half offset is half length, walking', () => {
    const r = stickVector([0, 0], [24, 0]);
    expect(len(r.dir)).toBeCloseTo(0.5);
    expect(r.run).toBe(false);
  });
  it('far offset clamps to 1 and runs', () => {
    const r = stickVector([0, 0], [0, 100]);
    expect(len(r.dir)).toBeCloseTo(1);
    expect(r.run).toBe(true);
  });
});

describe('stickVector at the origin', () => {
  it('has no NaN when the finger has not moved', () => {
    const r = stickVector([0, 0], [0, 0]);
    expect(r).toEqual({ dir: [0, 0], run: false });
    expect(Number.isNaN(r.dir[0])).toBe(false);
  });
});

describe('shouldIgnoreKey over a plain HUD button', () => {
  const btn = () => {
    document.body.innerHTML = '<div data-hud><button id="b">x</button></div>';
    return document.getElementById('b')!;
  };
  it('lets movement, Shift, E, M and R through', () => {
    const b = btn();
    for (const code of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight', 'KeyE', 'KeyM', 'KeyR'])
      expect(shouldIgnoreKey(b, code), code).toBe(false);
  });
  it('keeps Space and Enter for the button, and ignores everything without a code', () => {
    const b = btn();
    expect(shouldIgnoreKey(b, 'Space')).toBe(true);
    expect(shouldIgnoreKey(b, 'Enter')).toBe(true);
    expect(shouldIgnoreKey(b)).toBe(true);
  });
  it('never lets keys through inputs, selects, contenteditable, dialogs, links or the bare HUD', () => {
    for (const html of ['<input>', '<textarea></textarea>', '<select></select>', '<div contenteditable="true"></div>', '<div role="dialog"><button></button></div>', '<a href="/x"></a>', '<div data-hud><p></p></div>']) {
      document.body.innerHTML = '<div>' + html + '</div>';
      const el = document.body.firstElementChild!.firstElementChild!;
      const inner = el.firstElementChild ?? el;
      expect(shouldIgnoreKey(inner, 'KeyW'), html).toBe(true);
    }
  });
});

describe('screenDirToWorld', () => {
  it('screen up points away from the camera', () => {
    const yaw = Math.PI / 4;
    const w = screenDirToWorld([0, -1], yaw);
    expect(w[0] * -Math.sin(yaw) + w[1] * -Math.cos(yaw)).toBeCloseTo(1);
  });
  it('yaw 0: up is -z, right is +x', () => {
    const up = screenDirToWorld([0, -1], 0);
    const right = screenDirToWorld([1, 0], 0);
    expect(up[0]).toBeCloseTo(0);
    expect(up[1]).toBeCloseTo(-1);
    expect(right[0]).toBeCloseTo(1);
    expect(right[1]).toBeCloseTo(0);
  });
  it('preserves length', () => {
    expect(len(screenDirToWorld([0.3, 0.4], 1.1))).toBeCloseTo(0.5);
  });
});

describe('isHudTarget', () => {
  it('tap on HUD never produces a move intent', () => {
    document.body.innerHTML =
      '<div data-hud><button><span id="c"></span></button></div><canvas id="cv"></canvas>';
    expect(isHudTarget(document.getElementById('c'))).toBe(true);
    expect(isHudTarget(document.getElementById('cv'))).toBe(false);
    expect(isHudTarget(null)).toBe(false);
  });
});
