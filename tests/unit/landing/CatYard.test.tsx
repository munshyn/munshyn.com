import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CatYard } from '@/components/landing/CatYard';
import { laneOffset, legKeyframes } from '@/components/landing/yardMotion';
import { content } from '@/content';

const NO_CAT_LABEL = 'A little cat yard at dusk, with a cat tree, boxes and yarn';

describe('CatYard', () => {
  it('puts one cat on the front lane with its name tag', () => {
    const { container } = render(<CatYard cats={[{ name: 'Lonnie Lorrem' }]} />);
    expect(container.querySelectorAll('.yard-lane')).toHaveLength(1);
    expect(container.querySelector('.yard-perch')).toBeNull();
    expect(container.querySelector('.nametag')?.textContent).toBe('Lonnie Lorrem');
    expect(screen.getByRole('img', { name: /Lonnie Lorrem/ })).toBeTruthy();
  });

  it('renders both facings in each lane', () => {
    const { container } = render(<CatYard cats={[{ name: 'Lonnie Lorrem' }]} />);
    const lane = container.querySelector('.yard-lane')!;
    expect(lane.querySelector('.frame-a svg')).toBeTruthy();
    expect(lane.querySelector('.frame-b svg')).toBeTruthy();
    expect(lane.querySelector('.frame-a polygon.cat-leg-a')).toBeTruthy();
  });

  it('shows at most 3 cats: front lane, perch, mid lane', () => {
    const cats = ['Ada', 'Bo', 'Cy', 'Dot'].map((name) => ({ name }));
    const { container } = render(<CatYard cats={cats} />);
    expect(container.querySelectorAll('.yard-lane')).toHaveLength(2);
    expect(container.querySelectorAll('.yard-perch')).toHaveLength(1);
    expect(container.querySelector('.yard-perch .nametag')?.textContent).toBe('Bo');
    expect(container.textContent).not.toContain('Dot');
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe(`${NO_CAT_LABEL}, where Ada, Bo and Cy play`);
  });

  it.each([
    [['Ada'], 'Ada plays'],
    [['Ada', 'Bo'], 'Ada and Bo play'],
    [['Ada', 'Bo', 'Cy'], 'Ada, Bo and Cy play'],
  ])('words the label grammatically for %j', (names, tail) => {
    render(<CatYard cats={names.map((name) => ({ name }))} />);
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe(`${NO_CAT_LABEL}, where ${tail}`);
  });

  it('keeps the perch cat name tag always visible (no hover-only rule)', () => {
    const css = readFileSync(join(process.cwd(), 'app/globals.css'), 'utf8');
    expect(css).not.toMatch(/\.yard-perch[^{]*\.nametag/);
  });

  it('renders the empty yard with no cats', () => {
    const { container } = render(<CatYard cats={[]} />);
    expect(container.querySelector('.yard-lane, .yard-perch, .nametag')).toBeNull();
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe(NO_CAT_LABEL);
  });

  it('keeps a long name inside its tag', () => {
    const name = 'Sir Reginald Whiskerton the 3rd'.slice(0, 30);
    expect(name).toHaveLength(30);
    const { container } = render(<CatYard cats={[{ name }]} />);
    expect(container.querySelector('.nametag')?.textContent).toBe(name);
  });

  it('follows the layer order and hides every child from assistive tech', () => {
    const { container } = render(<CatYard cats={['Ada', 'Bo', 'Cy'].map((name) => ({ name }))} />);
    const yard = container.querySelector('.yard')!;
    const kids = Array.from(yard.children).filter((el) => el.tagName !== 'STYLE');
    expect(kids.map((el) => el.getAttribute('class'))).toEqual([
      'yard-base',
      'yard-layer back',
      'yard-perch',
      'yard-lane yard-lane-mid',
      'yard-layer front',
      'yard-layer yarn',
      'yard-lane yard-lane-front',
      'yard-layer lamps',
    ]);
    expect(kids[0].firstElementChild?.tagName.toLowerCase()).toBe('svg');
    for (const el of kids) expect(el.getAttribute('aria-hidden')).toBe('true');
  });

  it('keeps the yard markup small: under 115,000 chars raw and 25,000 bytes gzipped', () => {
    const html = renderToStaticMarkup(<CatYard cats={content.cats} />);
    expect(html.length).toBeLessThan(115_000);
    expect(gzipSync(html).length).toBeLessThan(25_000);
  });
});

describe('CatYard leg keyframes', () => {
  it('emits yard-prefixed names that cannot collide with other global keyframes', () => {
    const html = renderToStaticMarkup(<CatYard cats={content.cats} />);
    expect(html).toContain('@keyframes yard-leg-a{');
    expect(html).toContain('@keyframes yard-leg-b{');
    expect(html).not.toMatch(/@keyframes (legA|legB)/);
  });
});

describe('legKeyframes', () => {
  const k = legKeyframes('yard-leg-a', 0);
  const stops = [...k.matchAll(/(\d+)%\{transform:translateY\((-?\d+)px\)\}/g)].map((m) => [+m[1], +m[2]]);
  it('has 101 stops from 0% to 100%', () => {
    expect(k).toContain('0%{');
    expect(k).toContain('100%{');
    expect(stops).toHaveLength(101);
  });
  it('only lifts legs inside the walk windows', () => {
    const lifted = stops.filter(([, y]) => y === -3).map(([p]) => p);
    expect(lifted.some((p) => p > 35 && p < 50)).toBe(false);
    expect(lifted.some((p) => p >= 85)).toBe(false);
    expect(lifted).toContain(0);
    expect(lifted).not.toContain(1);
  });
  it('phase 1 lifts the other legs', () => {
    expect(legKeyframes('yard-leg-b', 1)).toContain('1%{transform:translateY(-3px)}');
    expect(legKeyframes('yard-leg-b', 1)).toContain('0%{transform:translateY(0px)}');
  });
});

describe('laneOffset', () => {
  it('is the travel as a percentage of the scene box', () => {
    expect(laneOffset(10, { x: 0, y: 0, w: 1400, h: 700 })).toEqual({ sx: '10.000%', sy: '10.000%' });
    expect(laneOffset(-22, { x: -5, y: 3, w: 832, h: 659 })).toEqual({ sx: '-37.019%', sy: '-23.369%' });
  });
});
