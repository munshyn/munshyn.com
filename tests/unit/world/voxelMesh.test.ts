import { describe, it, expect } from 'vitest';
import { toBatches, mergeColliders } from '@/world/logic/voxelMesh';
import type { Voxel } from '@/lib/voxel/types';

const v = (x: number, y: number, z: number, c = '#ff0000', o: Partial<Voxel> = {}): Voxel => ({ x, y, z, c, ...o });

describe('toBatches', () => {
  it('makes one batch per colour', () => {
    const b = toBatches([v(0, 0, 0), v(1, 0, 0), v(2, 0, 0, '#00ff00')]);
    expect(b).toHaveLength(2);
    expect(b.reduce((n, x) => n + x.count, 0)).toBe(3);
  });
  it('places the box centre, y up', () => {
    const [b] = toBatches([v(2, 0, 5)]);
    expect([b.matrices[12], b.matrices[13], b.matrices[14]]).toEqual([2.5, 5.5, 0.5]);
  });
  it('puts glow voxels in their own batch', () => {
    const b = toBatches([v(0, 0, 0), v(1, 0, 0, '#ff0000', { glow: true })]);
    expect(b).toHaveLength(2);
    expect(b.filter((x) => x.glow)).toHaveLength(1);
  });
  it('quantises noise to at most 8 shades and skips flat voxels', () => {
    const many = Array.from({ length: 400 }, (_, i) => v(i % 20, Math.floor(i / 20), 0, '#6e9a3e'));
    expect(toBatches(many, { noise: 0.1 }).length).toBeLessThanOrEqual(8);
    expect(toBatches(many.map((x) => ({ ...x, flat: true })), { noise: 0.1 })).toHaveLength(1);
  });
});

describe('mergeColliders', () => {
  it('merges a 4x1x1 bar into one box', () => {
    const boxes = mergeColliders([0, 1, 2, 3].map((x) => v(x, 0, 0)));
    expect(boxes).toHaveLength(1);
    expect(boxes[0].half).toEqual([2, 0.5, 0.5]);
  });
  it('splits an L shape into two boxes', () => {
    expect(mergeColliders([v(0, 0, 0), v(1, 0, 0), v(2, 0, 0), v(0, 0, 1)])).toHaveLength(2);
  });
  it('covers exactly the input cells', () => {
    const cells: Voxel[] = [];
    for (let x = 0; x < 6; x++)
      for (let y = 0; y < 5; y++)
        for (let z = 0; z < 3; z++) if ((x * 7 + y * 3 + z) % 5 !== 0) cells.push(v(x, y, z));
    const boxes = mergeColliders(cells);
    const covered = new Set<string>();
    let volume = 0;
    for (const b of boxes) {
      volume += b.half[0] * b.half[1] * b.half[2] * 8;
      // three (x, y, z) is voxel (x, z, y)
      for (let x = b.center[0] - b.half[0]; x < b.center[0] + b.half[0]; x++)
        for (let y = b.center[1] - b.half[1]; y < b.center[1] + b.half[1]; y++)
          for (let z = b.center[2] - b.half[2]; z < b.center[2] + b.half[2]; z++) covered.add(`${x},${z},${y}`);
    }
    expect(volume).toBe(cells.length);
    expect(covered).toEqual(new Set(cells.map((c) => `${c.x},${c.y},${c.z}`)));
  });
});
