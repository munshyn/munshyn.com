import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Section } from '@/components/home/Section';

describe('Section', () => {
  it('labels the section by its h2 and puts the kicker before it', () => {
    const { container } = render(
      <Section id="work" kicker="Work" title="Where I have worked">
        <p>body</p>
      </Section>,
    );
    const section = container.querySelector('section') as HTMLElement;
    const h2 = screen.getByRole('heading', { level: 2, name: 'Where I have worked' });
    expect(section.id).toBe('work');
    expect(h2.id).toBe('work-h');
    expect(section.getAttribute('aria-labelledby')).toBe('work-h');
    expect(section.className).toContain('hsec');
    expect(h2.previousElementSibling?.className).toBe('hsec-kicker');
    expect(h2.previousElementSibling?.textContent).toBe('Work');
    expect(screen.getByText('body')).toBeTruthy();
  });
  it('appends a custom className', () => {
    const { container } = render(
      <Section id="a" kicker="k" title="t" className="extra">
        x
      </Section>,
    );
    expect(container.querySelector('section')?.className).toContain('extra');
  });
});
