import { describe, it, expect } from 'vitest';
import { TOWN, KILL_Y, type Rect } from '@/world/logic/layout';
import { DISTRICTS, districtAt, hotbarDistricts, type DistrictId } from '@/world/logic/districts';
import { content } from '@/content';

const ids = Object.keys(TOWN.districts) as DistrictId[];
const overlap = (a: Rect, b: Rect) => a.x0 < b.x1 && b.x0 < a.x1 && a.z0 < b.z1 && b.z0 < a.z1;

describe('town layout', () => {
  it('has no overlapping districts and stays inside the town', () => {
    for (const id of ids) {
      const r = TOWN.districts[id];
      expect(r.x0).toBeGreaterThanOrEqual(0);
      expect(r.z0).toBeGreaterThanOrEqual(0);
      expect(r.x1).toBeLessThanOrEqual(TOWN.size.x);
      expect(r.z1).toBeLessThanOrEqual(TOWN.size.z);
    }
    for (let i = 0; i < ids.length; i++)
      for (let j = i + 1; j < ids.length; j++)
        expect(overlap(TOWN.districts[ids[i]], TOWN.districts[ids[j]]), `${ids[i]} vs ${ids[j]}`).toBe(false);
  });

  it('reaches every phase-2 district from the rooftop over paths', () => {
    const rects = [...Object.values(TOWN.districts), ...TOWN.paths];
    const walk = (x: number, z: number) => rects.some((r) => x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1);
    const key = (x: number, z: number) => `${x},${z}`;
    const start: [number, number] = [Math.floor(TOWN.spawn.rooftop[0]), Math.floor(TOWN.spawn.rooftop[2])];
    const seen = new Set([key(...start)]);
    const queue = [start];
    while (queue.length) {
      const [x, z] = queue.pop()!;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx;
        const nz = z + dz;
        if (walk(nx, nz) && !seen.has(key(nx, nz))) {
          seen.add(key(nx, nz));
          queue.push([nx, nz]);
        }
      }
    }
    for (const d of DISTRICTS.filter((d) => d.phase === 2)) {
      const s = TOWN.spawn[d.id];
      expect(seen.has(key(Math.floor(s[0]), Math.floor(s[2]))), d.id).toBe(true);
    }
  });

  it('maps spawns to their district and outside points to null', () => {
    for (const id of ids) expect(districtAt(TOWN.spawn[id][0], TOWN.spawn[id][2]), id).toBe(id);
    expect(districtAt(-1, -1)).toBeNull();
    expect(districtAt(TOWN.size.x + 5, 0)).toBeNull();
  });

  it('keeps the rooftop three blocks up and the kill plane below ground', () => {
    expect(TOWN.spawn.rooftop[1]).toBe(3);
    expect(KILL_Y).toBe(-5);
  });

  it('lists the lab on the hotbar only with AI content', () => {
    expect(hotbarDistricts({ ai: [] }).map((d) => d.id)).not.toContain('lab');
    const withAi = hotbarDistricts({ ai: [{} as never] });
    expect(withAi[withAi.length - 1].id).toBe('lab');
    expect(hotbarDistricts(content)[0].id).toBe('rooftop');
  });
});
