import { describe, it, expect } from 'vitest';
import {
  keysToIntent,
  classifyTouch,
  stickVector,
  screenDirToWorld,
  isHudTarget,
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
