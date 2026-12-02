import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Work } from '@/components/home/Work';
import { content } from '@/content';

describe('Work', () => {
  it('renders the lede from the spec', () => {
    render(<Work stories={content.stories} />);
    expect(
      screen.getByText(
        'Most of my work so far has been in fintech, where software has to be right every time. That habit comes with me to whatever I build next.',
      ),
    ).toBeTruthy();
  });

  it('renders one article per story with h3 and Problem / What I did / Result', () => {
    const { container } = render(<Work stories={content.stories} />);
    const articles = container.querySelectorAll('article');
    expect(articles.length).toBe(content.stories.length);
    articles.forEach((a, i) => {
      expect(a.querySelector('h3')?.textContent).toBe(content.stories[i].title);
      const dts = Array.from(a.querySelectorAll('dl dt')).map((d) => d.textContent);
      expect(dts).toEqual(['Problem', 'What I did', 'Result']);
    });
  });

  it('joins the stack with a middle dot', () => {
    const { container } = render(<Work stories={content.stories} />);
    const first = container.querySelector('article .stackline');
    expect(first?.textContent).toBe(content.stories[0].stack.join(' · '));
  });

  it('renders TODO results as written', () => {
    const { container } = render(
      <Work stories={[{ title: 't', problem: 'p', did: 'd', result: 'TODO (owner)', stack: ['a'] }]} />,
    );
    expect(container.querySelector('article')?.textContent).toContain('TODO (owner)');
  });

  it('puts exactly one aria-hidden belt inside the retry card', () => {
    const { container } = render(<Work stories={content.stories} />);
    const belts = container.querySelectorAll('.home-belt');
    expect(belts.length).toBe(1);
    expect(belts[0].getAttribute('aria-hidden')).toBe('true');
    const card = belts[0].closest('article') as HTMLElement;
    expect(card.querySelector('h3')?.textContent).toBe('Jobs that retry instead of failing');
    expect(belts[0].querySelectorAll('.home-job').length).toBe(4);
    expect(belts[0].querySelectorAll('.home-job-retry').length).toBe(1);
  });

  it('has no dates and no company name', () => {
    const { container } = render(<Work stories={content.stories} />);
    const text = container.textContent ?? '';
    expect(text).not.toMatch(/\b20\d\d\b/);
    expect(text).not.toContain('Clarity');
  });
});
