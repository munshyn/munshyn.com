import { describe, it, expect } from 'vitest';
import { fillSlots } from '@/world/logic/slots';
import { TOWN } from '@/world/logic/layout';
import { content } from '@/content';
import type { Content, Skill } from '@/content/types';

const manySkills = (n: number): Skill[] =>
  Array.from({ length: n }, (_, i) => ({ name: `S${i}`, group: 'tools', color: '#fff', core: i < 4 }));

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
    expect(r.warnings).toContain(`market: 40 skills but only ${n} slots`);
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
