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
  it('shows the pitch', () => {
    render(<Hero content={fixture} />);
    expect(screen.getByText(fixture.profile.pitch)).toBeTruthy();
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
  it('links to the résumé', () => {
    render(<Hero content={fixture} />);
    expect(screen.getByRole('link', { name: 'Read the résumé' }).getAttribute('href')).toBe('/resume');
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
  it('shows Play as the lantern button and switches the résumé link to stone', () => {
    render(<Hero content={{ ...fixture, features: { play: true } }} />);
    const play = screen.getByRole('link', { name: /play as my cat/i });
    expect(play.getAttribute('href')).toBe('/play');
    expect(play.getAttribute('data-umami-event')).toBe('play-start');
    expect(play.className).toContain('btn');
    expect(play.className).not.toContain('btn-stone');
    expect(screen.getByRole('link', { name: 'Read the résumé' }).className).toContain('btn-stone');
  });
  it('keeps the résumé link as the lantern button without Play', () => {
    render(<Hero content={{ ...fixture, features: { play: false } }} />);
    expect(screen.getByRole('link', { name: 'Read the résumé' }).className).not.toContain('btn-stone');
  });
});

describe('SiteNav', () => {
  it('hides Photos when media is empty', () => {
    render(<SiteNav content={{ ...fixture, media: [] }} />);
    expect(screen.queryByRole('link', { name: 'Photos' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Contact' }).getAttribute('href')).toBe('/resume#contact');
  });
  it('shows Photos when media exists', () => {
    const media = [{ kind: 'photo' as const, src: '/a.jpg', width: 1, height: 1 }];
    render(<SiteNav content={{ ...fixture, media }} />);
    expect(screen.getByRole('link', { name: 'Photos' }).getAttribute('href')).toBe('/resume#photos');
  });
});
