import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { ResumeHero } from '@/components/resume/ResumeHero';
import { ResumeNav } from '@/components/resume/ResumeNav';

describe('ResumeHero', () => {
  it('leads with the name, role line, quote and four chips', () => {
    const { container } = render(
      <ResumeHero profile={content.profile} contact={content.contact} features={content.features} cats={content.cats} roles={content.roles} skills={content.skills} />,
    );
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Husny Musharraf');
    const role = container.querySelector('.qhero-role') as HTMLElement;
    expect(role.textContent).toBe(`${content.profile.role} · ${content.profile.location}`);
    expect(container.querySelector('.qhero-quote')?.textContent).toBe(content.profile.headline);
    expect(container.querySelectorAll('.qhero-facts li').length).toBe(4);
    expect(screen.queryByRole('link', { name: /software engineer in/i })).toBeNull();
    expect(screen.getByRole('img', { name: 'A little cat yard in blocks' })).toBeTruthy();
  });
});

describe('ResumeNav', () => {
  it('links home and to the four sections', () => {
    render(<ResumeNav />);
    const nav = screen.getByRole('navigation', { name: 'Résumé sections' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Home', '/'],
      ['Experience', '#quests'],
      ['Skills', '#inventory'],
      ['Projects', '#builds'],
      ['Contact', '#contact'],
    ]);
  });
});
