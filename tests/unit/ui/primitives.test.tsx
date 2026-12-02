import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Bevel } from '@/components/ui/Bevel';
import { Button } from '@/components/ui/Button';
import { Keycap } from '@/components/ui/Keycap';
import { ItemSlot } from '@/components/ui/ItemSlot';
import { SkyBackdrop } from '@/components/ui/SkyBackdrop';

describe('primitives', () => {
  it('Button stone variant has btn-stone', () => {
    render(<Button href="/x" variant="stone">Go</Button>);
    const a = screen.getByRole('link', { name: 'Go' });
    expect(a.className).toContain('btn-stone');
    expect(a.className).toContain('btn');
  });
  it('Button lantern variant has no btn-stone', () => {
    render(<Button href="/x" variant="lantern">Go</Button>);
    expect(screen.getByRole('link').className).not.toContain('btn-stone');
  });
  it('Keycap renders a kbd', () => {
    const { container } = render(<Keycap>W</Keycap>);
    expect(container.querySelector('kbd')?.textContent).toBe('W');
  });
  it('ItemSlot renders label, count and core flag', () => {
    const { container } = render(<ItemSlot color="#fff" label="React" count={3} core />);
    expect(screen.getByText('React')).toBeTruthy();
    expect(screen.getByText('3')).toBeTruthy();
    expect(container.querySelector('[data-core="true"]')).not.toBeNull();
  });
  it('ItemSlot exposes years to screen readers and hides the corner number', () => {
    const { container } = render(<ItemSlot color="#fff" label="React" count={3} />);
    expect(container.querySelector('.item-label')?.textContent).toBe('React, 3 years');
    expect(container.querySelector('.item-count')?.getAttribute('aria-hidden')).toBe('true');
  });
  it('ItemSlot adds screen reader text for core skills only', () => {
    const { container, rerender } = render(<ItemSlot color="#fff" label="React" core />);
    expect(container.querySelector('.sr-only')?.textContent).toBe(', core skill');
    rerender(<ItemSlot color="#fff" label="React" />);
    expect(container.textContent).not.toContain('core skill');
  });
  it('ItemSlot without core sets data-core false', () => {
    const { container } = render(<ItemSlot color="#fff" label="Go" />);
    expect(container.querySelector('[data-core="false"]')).not.toBeNull();
  });
  it('Bevel renders chosen element with bevel class', () => {
    const { container } = render(<Bevel as="section" className="x">hi</Bevel>);
    const el = container.querySelector('section');
    expect(el?.className).toContain('bevel');
    expect(el?.className).toContain('x');
  });
  it('SkyBackdrop hides decorative layers', () => {
    const { container } = render(<SkyBackdrop>content</SkyBackdrop>);
    expect(screen.getByText('content')).toBeTruthy();
    expect(container.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThan(0);
  });
});
