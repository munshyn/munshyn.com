import { render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ContactLinks } from '@/components/contact/ContactLinks';
import { EmailLink } from '@/components/contact/EmailLink';

const base = { email: 'husny.sk@gmail.com', linkedin: 'https://linkedin.com/in/x' };

describe('EmailLink', () => {
  it('hides the raw address in markup but href resolves', () => {
    // The DOM re-serializes decoded text, so assert on the server-rendered source.
    expect(renderToStaticMarkup(<EmailLink email="husny.sk@gmail.com" />)).not.toContain('husny.sk@gmail.com');
    const { container } = render(<EmailLink email="husny.sk@gmail.com" />);
    const a = container.querySelector('a') as HTMLAnchorElement;
    expect(a.href).toBe('mailto:husny.sk@gmail.com');
    expect(a.textContent).toBe('husny.sk@gmail.com');
  });
});

describe('EmailLink id', () => {
  it('emits an escaped id on the anchor', () => {
    const { container } = render(<EmailLink email="a@b.co" id={'x"y'} />);
    expect(container.querySelector('a')?.getAttribute('id')).toBe('x"y');
    expect(renderToStaticMarkup(<EmailLink email="a@b.co" id="contact-email" />)).toContain('id="contact-email"');
  });
});

describe('ContactLinks', () => {
  it('hides absent links', () => {
    render(<ContactLinks contact={{ ...base, github: undefined, resumeUrl: 'TODO x' }} variant="buttons" />);
    const names = screen.getAllByRole('link').map((l) => l.textContent);
    expect(names).toEqual(['Email me', 'LinkedIn']);
  });
  it('skips a placeholder email', () => {
    render(<ContactLinks contact={{ ...base, email: 'TODO x' }} variant="buttons" />);
    expect(screen.queryByText('Email me')).toBeNull();
  });
  it('skips a placeholder linkedin', () => {
    render(<ContactLinks contact={{ ...base, linkedin: 'TODO x' }} variant="buttons" />);
    expect(screen.queryByText('LinkedIn')).toBeNull();
    expect(screen.getByText('Email me')).toBeTruthy();
  });
  it('sets link attributes and umami events', () => {
    render(<ContactLinks contact={{ ...base, github: 'https://github.com/x', resumeUrl: '/r.pdf' }} variant="list" />);
    const li = screen.getByText('LinkedIn');
    expect(li.getAttribute('target')).toBe('_blank');
    expect(li.getAttribute('rel')).toBe('noopener noreferrer');
    expect(li.getAttribute('data-umami-event')).toBe('contact-linkedin');
    const r = screen.getByText('Résumé PDF');
    expect(r.hasAttribute('download')).toBe(true);
    expect(r.getAttribute('data-umami-event')).toBe('resume-download');
    expect(screen.getByText('GitHub').getAttribute('data-umami-event')).toBe('contact-github');
    expect(screen.getByText('Email me').getAttribute('data-umami-event')).toBe('contact-email');
  });
});
