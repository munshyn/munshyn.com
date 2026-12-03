import { gzipSync } from 'node:zlib';
import { render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { Hero } from '@/components/landing/Hero';
import { SiteNav } from '@/components/landing/SiteNav';
import { content } from '@/content';

vi.mock('@/world/Game', () => ({ default: () => null }));

const fixture = {
  ...content,
  contact: { ...content.contact, email: 'a@b.co', linkedin: 'https://linkedin.com/in/x' },
};

describe('Hero', () => {
  it('keeps the hero markup small: under 115,000 chars raw and 25,000 bytes gzipped', () => {
    const html = renderToStaticMarkup(<Hero content={fixture} />);
    expect(html.length).toBeLessThan(115_000);
    expect(gzipSync(html).length).toBeLessThan(25_000);
  });
  it('shows the greeting then the name as h1', () => {
    render(<Hero content={fixture} />);
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1.textContent).toBe('Husny Musharraf');
    expect(h1.previousElementSibling?.textContent).toBe("Hi, I'm");
  });
  it('shows the headline and pitch as one paragraph', () => {
    render(<Hero content={fixture} />);
    expect(screen.getByText(`${fixture.profile.headline} ${fixture.profile.pitch}`)).toBeTruthy();
  });
  it('shows the open-to badge', () => {
    render(<Hero content={fixture} />);
    expect(screen.getByText(fixture.profile.openTo)).toBeTruthy();
  });
  it('links See my work to #work and no longer links the résumé', () => {
    const { container } = render(<Hero content={fixture} />);
    expect(screen.getByRole('link', { name: 'See my work' }).getAttribute('href')).toBe('#work');
    expect(container.querySelector('a[href^="/resume"]')).toBeNull();
  });
  it('has a scroll cue hidden from assistive tech', () => {
    const { container } = render(<Hero content={fixture} />);
    expect(container.querySelector('.home-cue')?.getAttribute('aria-hidden')).toBe('true');
  });
  it('shows the role under the name', () => {
    render(<Hero content={fixture} />);
    const role = screen.getByRole('heading', { level: 1 }).nextElementSibling;
    expect(role?.textContent).toBe(fixture.profile.role);
  });
  it('renders the cat yard with a label', () => {
    render(<Hero content={fixture} />);
    expect(screen.getByRole('img', { name: /cat yard at dusk/ })).toBeTruthy();
  });
  it('has an email contact link', () => {
    render(<Hero content={fixture} />);
    expect(screen.getByRole('link', { name: 'Email me' })).toBeTruthy();
  });
  it('shows a disabled "coming soon" Play, with no link to /play, when features.play is false', () => {
    const { container } = render(<Hero content={{ ...fixture, features: { play: false } }} />);
    const soon = screen.getByRole('link', { name: /play as my cat/i });
    expect(soon.getAttribute('href')).toBeNull();
    expect(soon.getAttribute('aria-disabled')).toBe('true');
    expect(screen.getByRole('tooltip').textContent).toBe('Coming soon');
    expect(soon.getAttribute('aria-describedby')).toBe(screen.getByRole('tooltip').id);
    expect(container.querySelector('a[href="/play"]')).toBeNull();
    expect(container.querySelector('[data-loadbar]')).toBeNull();
  });
  it('always puts See my work first as the lantern button, then Play, in both play states', () => {
    for (const play of [true, false]) {
      const { container, unmount } = render(<Hero content={{ ...fixture, features: { play } }} />);
      const ctas = container.querySelector('.landing-ctas') as HTMLElement;
      const first = ctas.firstElementChild as HTMLElement;
      expect(first.textContent).toBe('See my work');
      expect(first.className).toContain('btn');
      expect(first.className).not.toContain('btn-stone');
      const second = ctas.children[1] as HTMLElement;
      expect(second.textContent).toMatch(/play as my cat/i);
      unmount();
    }
  });
  it('links Play to /play with its umami event when the town is open', () => {
    render(<Hero content={{ ...fixture, features: { play: true } }} />);
    const play = screen.getByRole('link', { name: /play as my cat/i });
    expect(play.getAttribute('href')).toBe('/play');
    expect(play.getAttribute('data-umami-event')).toBe('play-start');
  });
});

describe('SiteNav', () => {
  const photo = [{ kind: 'photo' as const, src: '/a.jpg', width: 1, height: 1 }];
  it('links to on-page anchors, with no /resume hrefs', () => {
    const { container } = render(<SiteNav content={{ ...fixture, media: [] }} />);
    expect(screen.getByRole('link', { name: 'Work' }).getAttribute('href')).toBe('#work');
    expect(screen.getByRole('link', { name: 'Projects' }).getAttribute('href')).toBe('#projects');
    expect(screen.getByRole('link', { name: 'Contact' }).getAttribute('href')).toBe('#contact');
    expect(container.querySelector('a[href^="/resume"]')).toBeNull();
  });
  it('hides Photos when media has no photo', () => {
    render(<SiteNav content={{ ...fixture, media: [] }} />);
    expect(screen.queryByRole('link', { name: 'Photos' })).toBeNull();
  });
  it('shows Photos (#beyond) when media has a photo', () => {
    render(<SiteNav content={{ ...fixture, media: photo }} />);
    expect(screen.getByRole('link', { name: 'Photos' }).getAttribute('href')).toBe('#beyond');
  });
});
