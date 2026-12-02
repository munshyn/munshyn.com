import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Projects } from '@/components/home/Projects';
import { About } from '@/components/home/About';
import { Beyond } from '@/components/home/Beyond';
import { Stack } from '@/components/home/Stack';
import { monthLabel } from '@/components/home/format';
import { content } from '@/content';
import type { Media, Project } from '@/content/types';

const base: Project = { slug: 'x', title: 'X', year: 2026, summary: 's', stack: ['a'], highlights: [] };

describe('Projects', () => {
  it('renders three articles in content order with h3', () => {
    const { container } = render(<Projects projects={content.projects} />);
    const arts = container.querySelectorAll('article');
    expect(arts.length).toBe(3);
    arts.forEach((a, i) => expect(a.querySelector('h3')?.textContent).toBe(content.projects[i].title));
  });
  it('hides links for TODO repo', () => {
    render(<Projects projects={[{ ...base, links: { repo: 'TODO repo' } }]} />);
    expect(screen.queryByText('Code')).toBeNull();
  });
  it('shows a real repo link safely', () => {
    render(<Projects projects={[{ ...base, links: { repo: 'https://github.com/a/b' } }]} />);
    const a = screen.getByText('Code') as HTMLAnchorElement;
    expect(a.getAttribute('target')).toBe('_blank');
    expect(a.getAttribute('rel')).toBe('noopener noreferrer');
  });
  it('uses image when present, else an aria-hidden scene', () => {
    const { container, rerender } = render(
      <Projects projects={[{ ...base, image: { src: '/a.png', width: 10, height: 5, alt: 'Shot' } }]} />,
    );
    const img = screen.getByAltText('Shot');
    expect(img.getAttribute('loading')).toBe('lazy');
    rerender(<Projects projects={[base]} />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('svg[aria-hidden="true"]')).toBeTruthy();
  });
});

describe('About', () => {
  it('renders paragraphs, Now dl and updated month', () => {
    const { container } = render(<About profile={content.profile} now={content.now} />);
    content.profile.howIWork.forEach((p) => expect(screen.getByText(p)).toBeTruthy());
    const dts = Array.from(container.querySelectorAll('dl dt')).map((d) => d.textContent);
    expect(dts).toEqual(content.now.items.map((i) => i.label));
    expect(dts.length).toBe(4);
    expect(screen.getByText('Updated December 2026')).toBeTruthy();
  });
  it('monthLabel', () => {
    expect(monthLabel('2026-01')).toBe('January 2026');
    expect(monthLabel('2026-12')).toBe('December 2026');
  });
});

describe('Beyond', () => {
  const photo = (n: number): Media => ({ kind: 'photo', src: `/p${n}.jpg`, caption: `Cap ${n}`, width: 40, height: 50 });
  it('shows cat name and sentence, no photos grid when empty', () => {
    const { container } = render(<Beyond cats={content.cats} media={[]} />);
    expect(screen.getByText(content.cats[0].name)).toBeTruthy();
    expect(screen.getByText(/Lives here too\./)).toBeTruthy();
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('.home-photos')).toBeNull();
  });
  it('shows exactly 3 photos with captions as alt', () => {
    const { container } = render(<Beyond cats={content.cats} media={[1, 2, 3, 4].map(photo)} />);
    expect(container.querySelectorAll('img').length).toBe(3);
    expect(screen.getByAltText('Cap 1')).toBeTruthy();
  });
  it('shows photography line', () => {
    render(<Beyond cats={content.cats} media={[]} photography="I shoot streets" />);
    expect(screen.getByText('I shoot streets')).toBeTruthy();
  });
});

describe('Stack', () => {
  it('orders groups and lists the 12 featured skills', () => {
    const { container } = render(<Stack skills={content.skills} />);
    const heads = Array.from(container.querySelectorAll('h3')).map((h) => h.textContent);
    expect(heads).toEqual(['Front end and mobile', 'Back end and data', 'Tools']);
    expect(container.querySelectorAll('li').length).toBe(12);
    expect(container.textContent).not.toMatch(/\d+\s*y/);
    expect(container.textContent).not.toMatch(/core/i);
  });
  it('adds AI group only when featured', () => {
    const ai = { name: 'LLMs', group: 'ai' as const, color: '#fff', featured: true as const };
    const { container, rerender } = render(<Stack skills={content.skills} />);
    expect(screen.queryByText('AI')).toBeNull();
    rerender(<Stack skills={[...content.skills, ai]} />);
    expect(container.textContent).toContain('AI');
    expect(screen.getByText('LLMs')).toBeTruthy();
  });
});
