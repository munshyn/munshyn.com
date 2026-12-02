import { describe, it, expect } from 'vitest';
import { townVoxels, townBatches } from '@/world/models/town';
import { signVoxels } from '@/world/models/signs';
import { mergeColliders } from '@/world/logic/voxelMesh';
import { fillSlots } from '@/world/logic/slots';
import { DISTRICTS, districtAt } from '@/world/logic/districts';
import { TOWN } from '@/world/logic/layout';
import { content } from '@/content';
import type { Content, Project, Skill } from '@/content/types';
import { flood, heightAt, key, solidSet, type Cell } from './grid';

const { placed } = fillSlots(content);
const { voxels, groups } = townVoxels(placed);

// a full town: every market slot and every build plot used
const skills: Skill[] = Array.from({ length: 40 }, (_, i) => ({ name: `S${i}`, group: 'tools', color: '#3fb8c9', core: i < 4 }));
const projects: Project[] = ['home-server', 'overwatch-editor', 'this-site', 'other'].map((slug) => ({
  slug, title: slug, year: 2025, summary: '', stack: [], highlights: [],
}));
const fullPlaced = fillSlots({ ...content, skills, projects } as Content).placed;
const full = townVoxels(fullPlaced);

describe('townVoxels', () => {
  it('stays under the voxel and draw-call budgets, for real and full content', () => {
    expect(voxels.length).toBeLessThan(60_000);
    expect(full.voxels.length).toBeLessThan(60_000);
    expect(townBatches(placed).length).toBeLessThan(150);
    expect(townBatches(fullPlaced).length).toBeLessThan(150);
  });

  it('has a glowing voxel in every phase-2 district', () => {
    for (const d of DISTRICTS.filter((x) => x.phase === 2)) {
      const lit = voxels.some((v) => v.glow && districtAt(Math.floor(v.x), Math.floor(v.y)) === d.id);
      expect(lit, d.id).toBe(true);
    }
  });

  it('groups occluding buildings for fading', () => {
    const ids = Object.keys(groups);
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.every((g) => g.startsWith('building:'))).toBe(true);
    expect(ids).toContain('building:tower');
    expect(ids).toContain('building:rooftop');
  });

  it('keeps every voxel inside the town', () => {
    for (const v of full.voxels) {
      expect(v.x).toBeGreaterThanOrEqual(0);
      expect(v.x).toBeLessThan(TOWN.size.x);
      expect(v.y).toBeGreaterThanOrEqual(0);
      expect(v.y).toBeLessThan(TOWN.size.z);
    }
  });

  it('signVoxels returns something for every placed item', () => {
    for (const p of fullPlaced) expect(signVoxels(p).length, p.kind).toBeGreaterThan(0);
  });
});

describe('town matches the test grid model', () => {
  const solid = solidSet(fullPlaced);
  const occupied = new Set(full.voxels.map((v) => `${Math.floor(v.x)},${Math.floor(v.y)},${Math.floor(v.z)}`));
  const has = (x: number, z: number, h: number) => occupied.has(`${x},${z},${h}`);

  it('has a voxel standing on every solid cell', () => {
    for (const k of solid) {
      const [x, z] = k.split(',').map(Number);
      expect(has(x, z, heightAt(x, z) ?? 0), k).toBe(true);
    }
  });

  it('has a voxel at the top of every stair, deck and building cell', () => {
    for (let x = 0; x < TOWN.size.x; x++)
      for (let z = 0; z < TOWN.size.z; z++) {
        const h = heightAt(x, z);
        if (h === null) expect(has(x, z, 0), `${x},${z}`).toBe(true);
        else expect(has(x, z, h - 1), `${x},${z}`).toBe(true); // floor under every standing height
      }
  });

  it('leaves every reachable cell free at its standing height and the block above', () => {
    const spawn = TOWN.spawn.rooftop;
    const reach = flood([Math.floor(spawn[0]), Math.floor(spawn[2])] as Cell, solid);
    expect(reach.size).toBeGreaterThan(500);
    for (const k of reach) {
      const [x, z] = k.split(',').map(Number);
      const h = heightAt(x, z)!;
      expect(has(x, z, h), `${k} at ${h}`).toBe(false);
      expect(has(x, z, h + 1), `${k} above ${h}`).toBe(false);
    }
    expect(reach.has(key(24, 18))).toBe(false); // signpost cell is solid, not reachable
  });

  it('merges to a modest number of colliders', () => {
    const boxes = mergeColliders(full.voxels);
    expect(boxes.length).toBeGreaterThan(10);
    expect(boxes.length).toBeLessThan(2500);
  });
});
