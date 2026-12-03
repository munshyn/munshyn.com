import { describe, expect, it } from 'vitest';
import { isoBounds } from '@/lib/voxel/iso-svg';
import { catModel } from '@/lib/voxel/models/cat';
import {
  catNap,
  yardScene,
  yardStill,
  yardViewBox,
  YARD_FRONT_LANE,
  YARD_MID_LANE,
  YARD_PERCH,
} from '@/lib/voxel/models/yard';

const xy = (x: number, y: number) => `${x},${y}`;

describe('yardStill (link-preview picture)', () => {
  it('is every yard layer plus one standing cat in the coat it is given', () => {
    const s = yardScene();
    const layers = s.base.length + s.back.length + s.front.length + s.yarn.length + s.lamps.length;
    const coat = { base: '#111111', light: '#222222', stripe: '#333333', muzzle: '#444444', eyes: '#555555', collar: '#666666' };
    const v = yardStill(coat);
    expect(v.length).toBe(layers + catModel({ x: 0, y: 0, z: 0 }, 1, coat).length);
    expect(v.some((q) => q.c === '#111111')).toBe(true);
  });
});

describe('yard scene', () => {
  const scene = yardScene();
  it('has no empty layer', () => {
    for (const [name, layer] of Object.entries(scene)) expect(layer.length, name).toBeGreaterThan(0);
  });
  it('tags yarn and lanterns', () => {
    const red = scene.yarn.filter((v) => v.c !== '#3FB8C9');
    expect(red.length).toBeGreaterThan(0);
    expect(red.every((v) => v.cls === 'yarn')).toBe(true);
    expect(scene.yarn.some((v) => v.cls === undefined)).toBe(true); // the teal ball stays still
    expect(scene.lamps.filter((v) => v.glow).every((v) => v.cls === 'vox-lantern')).toBe(true);
  });
  it('keeps every lane path clear of props', () => {
    // grass tufts (base voxels above the ground) count as props too
    const tufts = scene.base.filter((v) => v.z > 0);
    const props = new Set([...scene.back, ...scene.front, ...tufts].map((v) => xy(v.x, v.y)));
    for (const lane of [YARD_FRONT_LANE, YARD_MID_LANE]) {
      const step = Math.sign(lane.travel);
      for (let i = 0; i <= Math.abs(lane.travel); i++) {
        const o = { x: lane.x + i * step, y: lane.y, z: lane.z };
        for (const facing of ['east', 'west'] as const)
          for (const v of catModel(o, 1, undefined, { facing })) expect(props.has(xy(v.x, v.y))).toBe(false);
      }
    }
  });
  it('lays the lawn as 2x2 tiles topped at z = 1, with no tuft hiding a tile top', () => {
    const tiles = scene.base.filter((v) => v.s === 2);
    expect(tiles).toHaveLength(22 * 7);
    expect(tiles.every((v) => v.z === -1 && v.x % 2 === 0 && v.y % 2 === 0)).toBe(true);
    const tufts = scene.base.filter((v) => v.s === undefined);
    expect(tufts.every((v) => v.z === 1 && !(v.x % 2 === 0 && v.y % 2 === 0))).toBe(true);
  });
  it('seats the perch cat on the bed (tail may hang off)', () => {
    const bed = new Set(scene.back.filter((v) => v.z === 9).map((v) => xy(v.x, v.y)));
    for (const v of catModel(YARD_PERCH, 1, undefined, { sleeping: true }).filter((q) => q.x >= YARD_PERCH.x))
      expect(bed.has(xy(v.x, v.y))).toBe(true);
  });
  it('viewBox contains every layer', () => {
    const vb = yardViewBox();
    for (const layer of Object.values(scene)) {
      const b = isoBounds(layer);
      expect(b.x).toBeGreaterThanOrEqual(vb.x);
      expect(b.y).toBeGreaterThanOrEqual(vb.y);
      expect(b.x + b.w).toBeLessThanOrEqual(vb.x + vb.w);
      expect(b.y + b.h).toBeLessThanOrEqual(vb.y + vb.h);
    }
  });
});

describe('still yard models', () => {
  it('catNap has no glow', () => {
    const m = catNap();
    expect(m.length).toBeGreaterThan(0);
    expect(m.some((v) => v.glow)).toBe(false);
  });
});
