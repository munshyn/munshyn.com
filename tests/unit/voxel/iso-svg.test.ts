import { describe, expect, it } from 'vitest';
import { isoBounds, renderIsoSvg } from '@/lib/voxel/iso-svg';
import type { Voxel } from '@/lib/voxel/types';

const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;
const fills = (s: string) =>
  [...s.matchAll(/<polygon points="[^"]*" fill="rgb\((\d+),(\d+),(\d+)\)"/g)].map((m) => Number(m[1]));
const vb = (s: string) => /viewBox="([^"]+)"/.exec(s)![1].split(' ').map(Number);

describe('renderIsoSvg', () => {
  it('culls hidden faces', () => {
    const v: Voxel[] = [
      { x: 0, y: 0, z: 0, c: '#808080' },
      { x: 1, y: 0, z: 0, c: '#808080' },
    ];
    expect(count(renderIsoSvg(v), /<polygon/g)).toBe(5);
  });
  it('is deterministic', () => {
    const v: Voxel[] = [
      { x: 0, y: 0, z: 0, c: '#808080', glow: true },
      { x: 1, y: 1, z: 0, c: '#B5523B' },
    ];
    expect(renderIsoSvg(v, { seed: 3 })).toBe(renderIsoSvg(v, { seed: 3 }));
  });
  it('does not mutate input', () => {
    const v: Voxel[] = [
      { x: 3, y: 3, z: 3, c: '#808080' },
      { x: 0, y: 0, z: 0, c: '#808080' },
    ];
    renderIsoSvg(v);
    expect(v[0].x).toBe(3);
  });
  it('sets role and label', () => {
    const v: Voxel[] = [{ x: 0, y: 0, z: 0, c: '#808080' }];
    const a = renderIsoSvg(v, { label: 'Cat' });
    expect(a).toContain('role="img"');
    expect(a).toContain('aria-label="Cat"');
    expect(renderIsoSvg(v)).toContain('aria-hidden="true"');
  });
  it('uses a unique glow filter id per input', () => {
    const a = renderIsoSvg([{ x: 0, y: 0, z: 0, c: '#FFD34E', glow: true }]);
    const b = renderIsoSvg([{ x: 5, y: 0, z: 0, c: '#FFD34E', glow: true }]);
    const id = (s: string) => /<filter id="([^"]+)"/.exec(s)![1];
    expect(id(a)).not.toBe(id(b));
    expect(a).toContain(`url(#${id(a)})`);
  });
  it('shades faces', () => {
    const base = { x: 0, y: 0, z: 0, c: '#808080', flat: true };
    const [top, y, x] = fills(renderIsoSvg([base]));
    expect(top).toBeGreaterThan(y);
    expect(y).toBeGreaterThan(x);
    const [t2, y2, x2] = fills(renderIsoSvg([{ ...base, front: true }]));
    expect(y2).toBeGreaterThan(t2);
    expect(y2).toBeGreaterThan(x2);
  });
  it('emits class and --d only when set, leaving other output unchanged', () => {
    const plain: Voxel[] = [{ x: 0, y: 0, z: 0, c: '#808080' }];
    const tagged: Voxel[] = [{ x: 0, y: 0, z: 0, c: '#808080', cls: 'vox-drop', delay: 120 }];
    const a = renderIsoSvg(plain);
    const b = renderIsoSvg(tagged);
    expect(a).not.toContain('class=');
    expect(a).not.toContain('--d');
    expect(count(b, /<polygon[^>]* class="vox-drop" style="--d:120ms"/g)).toBe(3);
    // stripping the added attributes gives the same polygons (ids aside)
    expect(b.replace(/ class="vox-drop" style="--d:120ms"/g, '').replace(/glow-\w+/g, '')).toBe(a.replace(/glow-\w+/g, ''));
  });
  it('rejects unsafe classes', () => {
    expect(() => renderIsoSvg([{ x: 0, y: 0, z: 0, c: '#808080', cls: 'a" onload="x' }])).toThrow();
  });
  it('supports half-size voxels', () => {
    const w = (s?: number) => vb(renderIsoSvg([{ x: 0, y: 0, z: 0, c: '#808080', s }], { pad: 0 }))[2];
    expect(w(0.5)).toBe(w(1) / 2);
  });
  it('renderIsoSvg uses a given viewBox', () => {
    const v: Voxel[] = [
      { x: 0, y: 0, z: 0, c: '#808080' },
      { x: 3, y: 2, z: 4, c: '#808080' },
    ];
    const svg = renderIsoSvg(v, { viewBox: { x: 1, y: 2, w: 3, h: 4 } });
    expect(svg).toContain('viewBox="1 2 3 4"');
    expect(svg).toContain('preserveAspectRatio="xMidYMax meet"');
    expect(renderIsoSvg(v)).not.toContain('preserveAspectRatio');
    const b = isoBounds(v);
    expect(vb(renderIsoSvg(v))).toEqual([b.x, b.y, b.w, b.h]);
  });
});
