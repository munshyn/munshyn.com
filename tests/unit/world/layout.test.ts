import { describe, it, expect } from 'vitest';
import {
  TOWN,
  KILL_Y,
  ROOFTOP_DECK,
  ROOFTOP_HEIGHT,
  ROOFTOP_STAIRS,
  TOWER_DECK,
  TOWER_HEIGHT,
  TOWER_STEPS,
  type Rect,
} from '@/world/logic/layout';
import { DISTRICTS, districtAt, hotbarDistricts, type DistrictId } from '@/world/logic/districts';
import { fillSlots } from '@/world/logic/slots';
import { content } from '@/content';
import type { Content, Project, Skill } from '@/content/types';
import { flood, heightAt, inRect, key, placedFootprint, ringCells, solidSet, wideCells, type Cell } from './grid';

const ids = Object.keys(TOWN.districts) as DistrictId[];
const overlap = (a: Rect, b: Rect) => a.x0 < b.x1 && b.x0 < a.x1 && a.z0 < b.z1 && b.z0 < a.z1;
const cellOf = (p: readonly number[]): Cell => [Math.floor(p[0]), Math.floor(p[2])];

// a full town: every market slot and every build plot used
const skills: Skill[] = Array.from({ length: 40 }, (_, i) => ({ name: `S${i}`, group: 'tools', color: '#fff', core: i < 4 }));
const projects: Project[] = Array.from({ length: 4 }, (_, i) => ({
  slug: `p${i}`, title: `P${i}`, year: 2025, summary: '', stack: [], highlights: [],
}));
const full: Content = { ...content, skills, projects };
const { placed } = fillSlots(full);
const solid = solidSet(placed);
const reach = flood(cellOf(TOWN.spawn.rooftop), solid);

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

  it('maps spawns to their district and outside points to null', () => {
    for (const id of ids) expect(districtAt(TOWN.spawn[id][0], TOWN.spawn[id][2]), id).toBe(id);
    expect(districtAt(-1, -1)).toBeNull();
    expect(districtAt(TOWN.size.x + 5, 0)).toBeNull();
  });

  it('treats x0 and z0 as inclusive and x1 and z1 as exclusive', () => {
    for (const id of ids) {
      const r = TOWN.districts[id];
      expect(districtAt(r.x0, r.z0), `${id} corner`).toBe(id);
      expect(districtAt(r.x1 - 0.01, r.z1 - 0.01), `${id} far corner`).toBe(id);
      expect(districtAt(r.x1, r.z0), `${id} x1`).not.toBe(id);
      expect(districtAt(r.x0, r.z1), `${id} z1`).not.toBe(id);
    }
  });

  it('puts every spawn on a free cell at the right height', () => {
    for (const id of ids) {
      const [x, z] = cellOf(TOWN.spawn[id]);
      expect(solid.has(key(x, z)), `${id} spawn is in a footprint`).toBe(false);
      expect(heightAt(x, z), `${id} spawn height`).toBe(TOWN.spawn[id][1]);
    }
    const props = [...ROOFTOP_STAIRS, ...TOWER_STEPS].map((c) => key(c.x, c.z));
    for (const id of ids) {
      const [x, z] = cellOf(TOWN.spawn[id]);
      expect(props, `${id} spawn is on a stair`).not.toContain(key(x, z));
    }
    // the plaza spawn does not touch the signpost
    const sign = placed.find((p) => p.kind === 'signpost')!;
    const [px, pz] = cellOf(TOWN.spawn.plaza);
    const [sx, sz] = cellOf(sign.pos);
    expect(Math.max(Math.abs(px - sx), Math.abs(pz - sz))).toBeGreaterThan(1);
  });

  it('reaches every phase-2 spawn from the rooftop with heights and solids', () => {
    for (const d of DISTRICTS.filter((d) => d.phase === 2)) {
      const [x, z] = cellOf(TOWN.spawn[d.id]);
      expect(reach.has(key(x, z)), d.id).toBe(true);
    }
  });

  it('reaches an approach cell for every interactable', () => {
    for (const p of placed) {
      const cells = placedFootprint(p);
      const ok = ringCells(cells).some(([x, z]) => reach.has(key(x, z)));
      expect(ok, `${p.kind} at ${p.pos.join(',')}`).toBe(true);
    }
  });

  it('keeps the main route at least two blocks wide', () => {
    const wide = wideCells(solid);
    const start = cellOf(TOWN.spawn.rooftop);
    const seen = flood(start, solid, wide);
    for (const id of ['plaza', 'market', 'builds'] as const) {
      const [x, z] = cellOf(TOWN.spawn[id]);
      expect(seen.has(key(x, z)), `2-wide route to ${id}`).toBe(true);
    }
  });

  it('climbs stairs and steps in exact 1-block rises ending at the deck', () => {
    const zs = [...new Set(ROOFTOP_STAIRS.map((c) => c.z))].sort((a, b) => b - a); // top first
    const hs = zs.map((z) => ROOFTOP_STAIRS.filter((c) => c.z === z).map((c) => c.h));
    for (const row of hs) expect(new Set(row).size).toBe(1);
    const rooftopHs = hs.map((r) => r[0]).reverse(); // street first
    expect(rooftopHs[0]).toBe(1);
    rooftopHs.forEach((h, i) => i > 0 && expect(h - rooftopHs[i - 1]).toBe(1));
    expect(ROOFTOP_HEIGHT - rooftopHs[rooftopHs.length - 1]).toBe(1);
    expect(inRect(ROOFTOP_DECK, ROOFTOP_STAIRS.find((c) => c.h === 2)!.x, ROOFTOP_DECK.z0)).toBe(true);

    expect(TOWER_STEPS[0].h).toBe(1);
    TOWER_STEPS.forEach((s, i) => {
      if (i > 0) {
        expect(s.h - TOWER_STEPS[i - 1].h).toBe(1);
        expect(TOWER_STEPS[i - 1].z - s.z).toBe(1);
      }
    });
    const last = TOWER_STEPS[TOWER_STEPS.length - 1];
    expect(TOWER_HEIGHT - last.h).toBe(1);
    expect(inRect(TOWER_DECK, last.x, last.z - 1)).toBe(true);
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
