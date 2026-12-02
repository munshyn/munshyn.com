import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { QuestLog } from '@/components/resume/QuestLog';
import { Inventory } from '@/components/resume/Inventory';
import { Builds } from '@/components/resume/Builds';
import { AiSection } from '@/components/resume/AiSection';
import { Media } from '@/components/resume/Media';
import { Education } from '@/components/resume/Education';
import { ContactBlock } from '@/components/resume/ContactBlock';
import { Cats } from '@/components/resume/Cats';
import { ResumeHero } from '@/components/resume/ResumeHero';
import { Footer } from '@/components/resume/Footer';
import { GrassDivider } from '@/components/resume/GrassDivider';
import ResumePage from '@/app/resume/page';

describe('QuestLog', () => {
  it('groups roles under one company with a month range', () => {
    const { container } = render(<QuestLog roles={content.roles} />);
    expect(screen.getAllByText('Clarity Techworks').length).toBe(1);
    expect(screen.getByText('Sep 2023 to May 2026')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 4, name: /^Software Developer/ })).toBeTruthy();
    expect(container.querySelectorAll('details').length).toBe(2);
    expect(container.querySelectorAll('summary')[0].textContent).toBe('Show more');
  });
  it('shows Present when a role has no end and no details for 3 or fewer highlights', () => {
    const roles = [{ ...content.roles[0], end: undefined, highlights: ['a', 'b', 'c'] }];
    const { container } = render(<QuestLog roles={roles} />);
    expect(screen.getAllByText('Jan 2025 to Present').length).toBe(2);
    expect(container.querySelectorAll('details').length).toBe(0);
  });
});

describe('Inventory', () => {
  it('renders one slot per skill with the core four marked', () => {
    const { container } = render(<Inventory skills={content.skills} />);
    expect(container.querySelectorAll('.item-slot').length).toBe(content.skills.length);
    expect(container.querySelectorAll('[data-core="true"]').length).toBe(4);
    expect(container.querySelectorAll('ul > li').length).toBe(content.skills.length);
    expect(screen.getByText('Gold frame: the four I reach for first. Number: years of use.')).toBeTruthy();
  });
});

describe('Inventory groups and core marker', () => {
  it('renders a heading per non-empty group and none for the empty AI group', () => {
    render(<Inventory skills={content.skills} />);
    for (const g of ['Frontend', 'Mobile', 'Backend', 'Data', 'Tools']) {
      expect(screen.getByRole('heading', { level: 3, name: g })).toBeTruthy();
    }
    expect(screen.queryByRole('heading', { level: 3, name: 'AI' })).toBeNull();
  });
  it('gives every core slot the accessible text ", core skill"', () => {
    const { container } = render(<Inventory skills={content.skills} />);
    const core = container.querySelectorAll('[data-core="true"]');
    expect(core.length).toBe(4);
    core.forEach((c) => expect(c.parentElement?.textContent).toContain(', core skill'));
  });
});

describe('ContactBlock cat', () => {
  it('renders a napping cat when there is a cat, none otherwise', () => {
    const { container, unmount } = render(
      <ContactBlock contact={content.contact} languages={['English']} cats={[{ name: 'A' }]} />,
    );
    const cat = container.querySelector('.contact-cat');
    expect(cat?.getAttribute('aria-hidden')).toBe('true');
    expect(cat?.querySelector('svg')).toBeTruthy();
    unmount();
    const r = render(<ContactBlock contact={content.contact} languages={['English']} cats={[]} />);
    expect(r.container.querySelector('.contact-cat')).toBeNull();
  });
});

describe('GrassDivider', () => {
  it('is aria-hidden', () => {
    const { container } = render(<GrassDivider />);
    expect(container.querySelector('.grass-divider')?.getAttribute('aria-hidden')).toBe('true');
  });
});

describe('Builds', () => {
  it('renders an article per project with hidden thumbnails and tags, skipping TODO links', () => {
    const todoProjects = content.projects.map((p) => ({ ...p, summary: 'Summary', links: { live: 'TODO live', repo: 'TODO repo' } }));
    const { container } = render(<Builds projects={todoProjects} />);
    const articles = container.querySelectorAll('article');
    expect(articles.length).toBe(todoProjects.length);
    articles.forEach((a) => {
      expect(a.querySelector('svg[aria-hidden="true"]')).toBeTruthy();
    });
    expect(within(articles[0] as HTMLElement).getByText('Next.js')).toBeTruthy();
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

describe('Education', () => {
  it('shows schools, grades and achievements', () => {
    render(<Education education={content.education} achievements={content.achievements} />);
    expect(screen.getByText('Universiti Teknologi Malaysia')).toBeTruthy();
    expect(screen.getByText(/BSc Computer Science/)).toBeTruthy();
    expect(screen.getByText('CGPA 3.97')).toBeTruthy();
    for (const a of content.achievements) expect(screen.getByText(a.title)).toBeTruthy();
  });
});

describe('ContactBlock', () => {
  it('states the roles sought', () => {
    render(<ContactBlock contact={content.contact} languages={content.profile.languages} cats={content.cats} />);
    expect(screen.getByText(/Open to software and AI engineering roles/)).toBeTruthy();
  });
  it('no longer ships a resume url', () => {
    expect(content.contact.resumeUrl).toBeUndefined();
  });
});

describe('Cats', () => {
  it('renders each cat as a named block model', () => {
    // Use whatever the first shipped cat is called, so renaming a cat in content never breaks this test.
    const name = content.cats[0].name;
    render(<Cats cats={content.cats} />);
    expect(screen.getByText(name)).toBeTruthy();
    expect(screen.getByRole('img', { name: `${name}, a silver tabby Scottish Fold in blocks` })).toBeTruthy();
    expect(document.querySelector('img')).toBeNull();
  });
  it('says "My cat" for one cat and "My cats" for several', () => {
    const { unmount } = render(<Cats cats={[{ name: 'A' }]} />);
    expect(screen.getByRole('heading', { name: 'My cat' })).toBeTruthy();
    unmount();
    render(<Cats cats={[{ name: 'A' }, { name: 'B' }]} />);
    expect(screen.getByRole('heading', { name: 'My cats' })).toBeTruthy();
  });
  it('uses a custom coat colour in the SVG', () => {
    const coat = { base: '#FF0000', light: '#00FF00', stripe: '#0000FF', muzzle: '#FFFFFF', eyes: '#123456', collar: '#654321' };
    const { container } = render(<Cats cats={[{ name: 'Rusty', coat }]} />);
    expect(screen.getByRole('img', { name: 'Rusty in blocks' })).toBeTruthy();
    // base #FF0000 top face is shaded 1.12 -> rgb(255,0,0)
    expect(container.innerHTML).toMatch(/fill="rgb\(255,0,0\)"/);
  });
});

describe('Footer', () => {
  it('has the build and credits lines', () => {
    render(<Footer />);
    expect(screen.getByText(/Built with Next\.js and React Three Fiber/)).toBeTruthy();
    expect(screen.getByText(/Photos and block art by Husny/)).toBeTruthy();
    expect(
      screen.getByText('Fonts: Jersey 15 and IBM Plex Mono (SIL Open Font License)'),
    ).toBeTruthy();
  });
  it('renders no source link while the repo is a TODO', () => {
    const projects = content.projects.map((p) =>
      p.slug === 'this-site' ? { ...p, links: { repo: 'TODO repo url' } } : p,
    );
    const { container } = render(<Footer projects={projects} />);
    expect(container.querySelectorAll('a').length).toBe(0);
    expect(container.textContent).not.toContain('TODO');
  });
  it('links Source code when the repo url is real', () => {
    const projects = content.projects.map((p) =>
      p.slug === 'this-site' ? { ...p, links: { repo: 'https://github.com/x/y' } } : p,
    );
    render(<Footer projects={projects} />);
    expect(screen.getByRole('link', { name: 'Source code' }).getAttribute('href')).toBe('https://github.com/x/y');
  });
});

describe('ResumeHero play link', () => {
  it('shows Play as my cat linking to /play', () => {
    render(<ResumeHero profile={content.profile} contact={content.contact} features={{ play: true }} cats={content.cats} roles={content.roles} skills={content.skills} />);
    const a = screen.getByRole('link', { name: /play as my cat/i });
    expect(a.getAttribute('href')).toBe('/play');
    expect(a.getAttribute('data-umami-event')).toBe('play-start');
  });
  it('shows a disabled "coming soon" Play when the town is closed', () => {
    const { container } = render(<ResumeHero profile={content.profile} contact={content.contact} features={{ play: false }} cats={content.cats} roles={content.roles} skills={content.skills} />);
    const soon = screen.getByRole('link', { name: /play as my cat/i });
    expect(soon.getAttribute('aria-disabled')).toBe('true');
    expect(screen.getByRole('tooltip').textContent).toBe('Coming soon');
    expect(container.querySelector('a[href="/play"]')).toBeNull();
  });
  it('is closed in the shipped content until the town launches', () => {
    expect(content.features.play).toBe(false);
  });
});

describe('ResumePage', () => {
  it('has all fixed headings and no private details', () => {
    const { container } = render(<ResumePage />);
    for (const h of ['Experience Quest log', 'Skills Inventory', 'Projects Builds', 'Education Achievements', 'My cat', 'Hiring? Say hi.']) {
      expect(screen.getByRole('heading', { name: h })).toBeTruthy();
    }
    expect(screen.getByRole('heading', { level: 1, name: 'Husny Musharraf' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Home' }).getAttribute('href')).toBe('/');
    const hero = container.querySelector('#intro') as HTMLElement;
    expect(within(hero).getByRole('link', { name: 'LinkedIn' }).getAttribute('data-umami-event')).toBe('contact-linkedin');
    expect(within(hero).getByRole('link', { name: 'Email me' }).getAttribute('data-umami-event')).toBe('contact-email');
    expect(screen.queryByRole('heading', { name: 'AI experiments' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Photos and video' })).toBeNull();
    const html = container.innerHTML.replace(content.projects[2].summary, '');
    expect(html).not.toContain('+60');
    expect(html).not.toContain('tel:');
    expect(html).not.toContain('TODO');
    // raw-address-in-source is pinned by the EmailLink test; jsdom decodes entities in innerHTML.
  });
});
