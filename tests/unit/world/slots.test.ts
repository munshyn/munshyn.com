import { describe, it, expect } from 'vitest';
import { fillSlots, LARGE_SLOTS, SMALL_SLOTS } from '@/world/logic/slots';
import { TOWN, ROOFTOP_DECK, ROOFTOP_HEIGHT } from '@/world/logic/layout';
import { placedFootprint } from './grid';
import { content } from '@/content';
import type { Content, Skill } from '@/content/types';

const manySkills = (n: number): Skill[] =>
  Array.from({ length: n }, (_, i) => ({ name: `S${i}`, group: 'tools', color: '#fff', core: i < 4 }));

describe('stall fade groups', () => {
  it('split rows at the stair gap and keep the east pocket apart', async () => {
    const { signGroup } = await import('@/world/models/signs');
    const { STALL_STAIR_X, SMALL_SLOTS } = await import('@/world/logic/slots');
    expect(STALL_STAIR_X).toBe(28);
    const skill = content.skills[0];
    const at = (i: number) => signGroup({ kind: 'skill', district: 'market', size: 'small', skill, pos: SMALL_SLOTS[i] });
    expect(at(0)).toBe('building:stalls-35-w'); // west of the gap
    expect(at(3)).toBe('building:stalls-35-e'); // first stall east of the gap
    expect(at(SMALL_SLOTS.length - 1)).toBe('building:stalls-pocket');
    expect(at(SMALL_SLOTS.length - 2)).toBe('building:stalls-pocket');
  });
});

describe('fillSlots', () => {
  const { placed, warnings } = fillSlots(content);
  const of = (kind: string) => placed.filter((p) => p.kind === kind);

  it('places one intro, signpost and contact', () => {
    expect(of('intro')).toHaveLength(1);
    expect(of('signpost')).toHaveLength(1);
    expect(of('contact')).toHaveLength(1);
  });

  it('places every skill, core ones large', () => {
    const skills = placed.flatMap((p) => (p.kind === 'skill' ? [p] : []));
    expect(skills).toHaveLength(content.skills.length);
    for (const s of skills) expect(s.size).toBe(s.skill.core ? 'large' : 'small');
    expect(skills.filter((s) => s.size === 'large')).toHaveLength(content.skills.filter((s) => s.core).length);
  });

  it('places every project and warns about nothing for real content', () => {
    expect(of('project')).toHaveLength(content.projects.length);
    expect(warnings).toEqual([]);
  });

  it('keeps every position inside its district', () => {
    for (const p of placed) {
      const r = TOWN.districts[p.district];
      expect(p.pos[0] >= r.x0 && p.pos[0] < r.x1 && p.pos[2] >= r.z0 && p.pos[2] < r.z1, p.kind).toBe(true);
    }
  });

  it('caps and warns on overflow', () => {
    const big: Content = { ...content, skills: manySkills(40) };
    const r = fillSlots(big);
    const n = r.placed.filter((p) => p.kind === 'skill').length;
    expect(n).toBeLessThan(40);
    expect(n).toBe(LARGE_SLOTS.length + SMALL_SLOTS.length);
    expect(r.warnings).toContain(`market: 40 skills but only ${n} slots`);
  });

  it('warns about core skills beyond the large slots even when the total overflows', () => {
    const many = manySkills(40).map((s, i) => ({ ...s, core: i < 6 }));
    const r = fillSlots({ ...content, skills: many });
    expect(r.warnings.some((w) => w.includes('6 core skills'))).toBe(true);
    expect(r.warnings.some((w) => w.includes('40 skills'))).toBe(true);
  });

  it('derives the intro from the rooftop deck', () => {
    const intro = placed.find((p) => p.kind === 'intro')!;
    expect(intro.pos).toEqual([ROOFTOP_DECK.x0 + 2, ROOFTOP_HEIGHT, (ROOFTOP_DECK.z0 + ROOFTOP_DECK.z1) / 2]);
    expect(intro.pos[0]).toBeGreaterThanOrEqual(ROOFTOP_DECK.x0);
    expect(intro.pos[0]).toBeLessThan(ROOFTOP_DECK.x1);
    expect(intro.pos[2]).toBeGreaterThanOrEqual(ROOFTOP_DECK.z0);
    expect(intro.pos[2]).toBeLessThan(ROOFTOP_DECK.z1);
  });

  it('keeps every footprint inside its district and never overlapping another', () => {
    const projects = Array.from({ length: 4 }, (_, i) => ({ ...content.projects[0], slug: `p${i}` }));
    const r = fillSlots({ ...content, skills: manySkills(40), projects });
    const seen = new Map<string, string>();
    for (const p of r.placed) {
      for (const [x, z] of placedFootprint(p)) {
        const d = TOWN.districts[p.district];
        expect(x >= d.x0 && x < d.x1 && z >= d.z0 && z < d.z1, `${p.kind} cell ${x},${z} outside ${p.district}`).toBe(true);
        const k = `${x},${z}`;
        expect(seen.has(k), `${p.kind} overlaps ${seen.get(k)} at ${k}`).toBe(false);
        seen.set(k, p.kind);
      }
    }
  });

  it('has at least 18 market slots and no overlapping footprints', () => {
    const r = fillSlots({ ...content, skills: manySkills(40) });
    const boxes = r.placed.flatMap((p) =>
      p.kind === 'skill'
        ? [{ x: p.pos[0], z: p.pos[2], w: p.size === 'large' ? 6 : 3, d: p.size === 'large' ? 5 : 3 }]
        : [],
    );
    expect(boxes.length).toBeGreaterThanOrEqual(18);
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        const hit = Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.z - b.z) < (a.d + b.d) / 2;
        expect(hit, `${i} vs ${j}`).toBe(false);
      }
  });
});
