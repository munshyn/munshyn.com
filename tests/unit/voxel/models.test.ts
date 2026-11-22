import { describe, expect, it } from 'vitest';
import { wordModel } from '@/lib/voxel/models/letters';
import { catModel } from '@/lib/voxel/models/cat';
import { buildThumb, catPortrait, heroScene } from '@/lib/voxel/models/scenes';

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
    expect(v.filter((x) => x.c === '#15121C').length).toBeGreaterThanOrEqual(1);
    expect(v.filter((x) => x.c === '#E7ECEF')).toHaveLength(1);
    // head is x 5..7, z 2..4 (top voxel z=4). Folded ears: single flat blocks, no taller than head top + 1.
    const head = v.filter((x) => x.x >= 5 && x.x <= 7 && x.z >= 2 && x.z <= 4);
    const headTop = Math.max(...head.map((x) => x.z));
    const ears = v.filter((x) => x.c === '#4B4F57' && x.x >= 5 && x.z > headTop);
    expect(ears).toHaveLength(2);
    expect(ears.every((e) => e.z <= headTop + 1)).toBe(true);
  });
  it('catModel half scale uses half-size voxels', () => {
    expect(catModel(o, 0.5).every((x) => x.s === 0.5)).toBe(true);
  });
  it('scenes build', () => {
    expect(heroScene().length).toBeGreaterThan(100);
    expect(catPortrait().length).toBeGreaterThan(50);
    for (const s of ['home-server', 'vue-workshop', 'this-site', 'other']) {
      expect(buildThumb(s).length).toBeGreaterThan(5);
    }
  });
});
