import { describe, expect, it } from 'vitest';
import { wordModel } from '@/lib/voxel/models/letters';
import { catModel, DEFAULT_COAT } from '@/lib/voxel/models/cat';
import { buildThumb, catPortrait } from '@/lib/voxel/models/scenes';

const o = { x: 0, y: 0, z: 0 };
describe('models', () => {
  it('wordModel HUSNY uses front faces', () => {
    const v = wordModel('HUSNY', o, ['#C2553C']);
    expect(v.length).toBeGreaterThan(0);
    expect(v.every((x) => x.front)).toBe(true);
  });
  it('wordModel throws on unsupported glyph', () => {
    expect(() => wordModel('Q', o, ['#fff'])).toThrow('Unsupported glyph: Q');
  });
  it('catModel has the spec details', () => {
    const v = catModel(o);
    expect(v.filter((x) => x.c === '#E8A53A')).toHaveLength(2);
    expect(v.filter((x) => x.c === '#0E171B').length).toBeGreaterThanOrEqual(1);
    // head is x 5..7, z 2..4 (top voxel z=4). Folded ears: single flat blocks, no taller than head top + 1.
    const head = v.filter((x) => x.x >= 5 && x.x <= 7 && x.z >= 2 && x.z <= 4);
    const headTop = Math.max(...head.map((x) => x.z));
    const ears = v.filter((x) => x.c === '#4B4F57' && x.x >= 5 && x.z > headTop);
    expect(ears).toHaveLength(2);
    expect(ears.every((e) => e.z <= headTop + 1)).toBe(true);
  });
  it('catModel has no bell', () => {
    const v = catModel(o);
    expect(v.some((x) => x.x === 8 && x.y === 1 && x.z === 1)).toBe(false);
    expect(v.some((x) => x.c === '#E7ECEF')).toBe(false);
  });
  it('catModel west mirrors x', () => {
    const v = catModel(o, 1, undefined, { facing: 'west' });
    const eyes = v.filter((x) => x.c === DEFAULT_COAT.eyes);
    expect(eyes).toHaveLength(2);
    expect(eyes.every((e) => e.x === -1)).toBe(true);
    const tail = v.filter((x) => x.y === 1 && x.x >= 7);
    expect(tail).toHaveLength(4);
  });
  it('catModel sleeping closes the eyes', () => {
    const v = catModel(o, 1, undefined, { sleeping: true });
    expect(v.some((x) => x.glow)).toBe(false);
    expect(v.filter((x) => x.x === 7 && x.z === 3 && x.y !== 1 && x.c === DEFAULT_COAT.stripe)).toHaveLength(2);
  });
  it('catModel parts tags', () => {
    const v = catModel(o, 1, undefined, { parts: true });
    const has = (t: string) => v.filter((x) => x.cls?.split(' ').includes(t));
    expect(has('cat-leg-a')).toHaveLength(2);
    expect(has('cat-leg-b')).toHaveLength(2);
    expect(has('cat-tail')).toHaveLength(4);
    expect(has('cat-tail-tip')).toHaveLength(1);
    expect(has('cat-tail-tip')[0].cls).toContain('cat-tail');
    expect(has('cat-eye')).toHaveLength(2);
    expect(catModel(o, 1, undefined, { parts: true, sleeping: true }).some((x) => x.cls?.includes('cat-eye'))).toBe(false);
    expect(catModel(o).every((x) => x.cls === undefined)).toBe(true);
  });
  it('catModel half scale uses half-size voxels', () => {
    expect(catModel(o, 0.5).every((x) => x.s === 0.5)).toBe(true);
  });
  it('scenes build', () => {
    expect(catPortrait().length).toBeGreaterThan(50);
    for (const s of ['home-server', 'overwatch-editor', 'this-site', 'other']) {
      expect(buildThumb(s).length).toBeGreaterThan(5);
    }
    // a slug with no dedicated thumbnail falls through to the generic crate
    expect(buildThumb('overwatch-editor')).toEqual(buildThumb('other'));
  });
});
