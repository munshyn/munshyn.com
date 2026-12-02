import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { SkyLife, SkySceneClouds } from '@/components/landing/SkyLife';
import { SkyBackdrop } from '@/components/ui/SkyBackdrop';

describe('SkyLife', () => {
  const { container } = render(<SkyLife />);
  const root = container.firstElementChild as HTMLElement;

  it('renders 13 stars, 2 birds, 7 fireflies and a glow', () => {
    expect(root.querySelectorAll('.sky-star')).toHaveLength(13);
    expect(root.querySelectorAll('.sky-bird')).toHaveLength(2);
    expect(root.querySelectorAll('.sky-fly')).toHaveLength(7);
    expect(root.querySelectorAll('.sky-glow')).toHaveLength(1);
  });

  it('has far, mid and near cloud layers of exactly two strips each', () => {
    const layers = root.querySelectorAll('.sky-clouds');
    expect(layers).toHaveLength(3);
    for (const name of ['far', 'mid', 'near']) {
      const layer = root.querySelector(`.sky-clouds-${name}`) as HTMLElement;
      expect(layer.querySelectorAll('.sky-strip')).toHaveLength(2);
      expect(layer.querySelectorAll('.cloud svg').length).toBeGreaterThan(0);
    }
  });

  it('draws a skyline with windows that light once', () => {
    expect(root.querySelectorAll('.sky-skyline polygon.win').length).toBeGreaterThan(0);
  });

  it('is entirely aria-hidden', () => {
    expect(root.getAttribute('aria-hidden')).toBe('true');
    for (const el of Array.from(root.children)) expect(el.getAttribute('aria-hidden')).toBe('true');
  });
});

describe('cloud placement', () => {
  it('places every cloud <use> over its own viewBox so no edge is clipped', () => {
    const { container } = render(<SkyLife />);
    const uses = container.querySelectorAll('.cloud use');
    expect(uses.length).toBeGreaterThan(0);
    for (const use of uses) {
      const vb = use.closest('svg')!.getAttribute('viewBox')!.split(' ');
      expect([use.getAttribute('x'), use.getAttribute('y'), use.getAttribute('width'), use.getAttribute('height')]).toEqual(vb);
    }
  });
});

describe('SkySceneClouds', () => {
  it('is the aria-hidden far and mid strip for narrow screens', () => {
    const { container } = render(<SkySceneClouds />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute('aria-hidden')).toBe('true');
    expect(root.querySelectorAll('.sky-clouds')).toHaveLength(2);
    expect(root.querySelector('.sky-clouds-near')).toBeNull();
  });
});

describe('SkyBackdrop life', () => {
  it('keeps the 2-cloud, 3-star markup by default', () => {
    const { container } = render(<SkyBackdrop>x</SkyBackdrop>);
    expect(container.querySelectorAll('.sky-star')).toHaveLength(3);
    expect(container.querySelectorAll('.sky-cloud')).toHaveLength(2);
    expect(container.querySelector('.sky-life')).toBeNull();
  });
  it('renders SkyLife behind the content when life is set', () => {
    const { container } = render(<SkyBackdrop life>x</SkyBackdrop>);
    expect(container.querySelector('.sky-life')).not.toBeNull();
    expect(container.querySelectorAll('.sky-cloud')).toHaveLength(0);
    expect(container.querySelector('.sky-content')?.textContent).toBe('x');
  });
});
