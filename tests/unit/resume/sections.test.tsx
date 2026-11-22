import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { QuestLog } from '@/components/resume/QuestLog';
import { Inventory } from '@/components/resume/Inventory';
import { Builds } from '@/components/resume/Builds';
import { AiSection } from '@/components/resume/AiSection';
import { Media } from '@/components/resume/Media';
import { Achievements } from '@/components/resume/Achievements';
import { Cats } from '@/components/resume/Cats';
import { Footer } from '@/components/resume/Footer';
import ResumePage from '@/app/resume/page';

describe('QuestLog', () => {
  it('shows year range and month detail for both roles', () => {
    render(<QuestLog roles={content.roles} />);
    expect(screen.getByText('2025 to 2026')).toBeTruthy();
    expect(screen.getByText('Jan 2025 to May 2026')).toBeTruthy();
    expect(screen.getByText('2023 to 2024')).toBeTruthy();
    expect(screen.getByText('Sep 2023 to Dec 2024')).toBeTruthy();
  });
  it('shows Present when a role has no end', () => {
    const roles = [{ ...content.roles[0], end: undefined }];
    render(<QuestLog roles={roles} />);
    expect(screen.getByText('2025 to Present')).toBeTruthy();
    expect(screen.getByText('Jan 2025 to Present')).toBeTruthy();
  });
});

describe('Inventory', () => {
  it('renders one slot per skill with the core four marked', () => {
    const { container } = render(<Inventory skills={content.skills} />);
    expect(container.querySelectorAll('.item-slot').length).toBe(content.skills.length);
    expect(container.querySelectorAll('[data-core="true"]').length).toBe(4);
    expect(screen.getByText('Gold frame: the four I reach for first. Number: years of use.')).toBeTruthy();
  });
});

describe('Builds', () => {
  it('renders an article per project with hidden thumbnails and tags, skipping TODO links', () => {
    const { container } = render(<Builds projects={content.projects} />);
    const articles = container.querySelectorAll('article');
    expect(articles.length).toBe(content.projects.length);
    articles.forEach((a) => {
      expect(a.querySelector('svg[aria-hidden="true"]')).toBeTruthy();
    });
    expect(within(articles[0] as HTMLElement).getByText('Docker')).toBeTruthy();
    expect(container.innerHTML).not.toContain('TODO');
    expect(container.querySelectorAll('a').length).toBe(0);
  });
  it('renders real links', () => {
    const projects = [{ ...content.projects[0], links: { live: 'https://example.com' } }];
    render(<Builds projects={projects} />);
    expect(screen.getByRole('link').getAttribute('href')).toBe('https://example.com');
  });
});

describe('optional sections', () => {
  it('hides AI and media sections when empty', () => {
    expect(AiSection({ ai: [] })).toBeNull();
    expect(Media({ media: [] })).toBeNull();
  });
});

describe('Achievements', () => {
  it('shows the achievements', () => {
    render(<Achievements achievements={content.achievements} />);
    expect(screen.getByText('Top of the class')).toBeTruthy();
    expect(screen.getByText('CS degree, UTM, CGPA 3.97')).toBeTruthy();
  });
});

describe('Cats', () => {
  it('renders both images with alt text', () => {
    render(<Cats cats={content.cats} />);
    expect(screen.getAllByRole('img').length).toBe(2);
    content.cats.forEach((c) => expect(screen.getByAltText(c.alt)).toBeTruthy());
  });
});

describe('Footer', () => {
  it('has the build and credits lines', () => {
    render(<Footer />);
    expect(screen.getByText(/Built with Next\.js and React Three Fiber/)).toBeTruthy();
    expect(screen.getByText(/Photos and block art by Husny/)).toBeTruthy();
  });
});

describe('ResumePage', () => {
  it('has all fixed headings and no private details', () => {
    const { container } = render(<ResumePage />);
    for (const h of ['Quest log', 'Inventory', "Things I've built", 'Achievements', 'My cat', 'Hiring? Say hi.']) {
      expect(screen.getByRole('heading', { name: h })).toBeTruthy();
    }
    expect(screen.queryByRole('heading', { name: 'AI experiments' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Photos and video' })).toBeNull();
    const html = container.innerHTML;
    expect(html).not.toContain('+60');
    expect(html).not.toContain('1234567');
    expect(html).not.toContain('Sample Street');
    expect(html).not.toContain('TODO');
    // raw-address-in-source is pinned by the EmailLink test; jsdom decodes entities in innerHTML.
  });
});
