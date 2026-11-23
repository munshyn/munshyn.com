import { describe, expect, it } from 'vitest';
import { occludingGroups } from '@/world/logic/occluders';

const box = (min: [number, number, number], max: [number, number, number]) => ({ min, max });

describe('occludingGroups', () => {
  const cam: [number, number, number] = [10, 10, 10];
  const target: [number, number, number] = [0, 0, 0];
  it('returns a box between camera and target', () => {
    expect(occludingGroups(cam, target, { a: box([4, 4, 4], [6, 6, 6]) })).toEqual(['a']);
  });
  it('ignores a box beside the segment', () => {
    expect(occludingGroups(cam, target, { b: box([4, 4, -20], [6, 6, -18]) })).toEqual([]);
  });
  it('ignores a box behind the target', () => {
    expect(occludingGroups(cam, target, { c: box([-6, -6, -6], [-4, -4, -4]) })).toEqual([]);
  });
});
