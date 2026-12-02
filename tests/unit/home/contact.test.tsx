import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Contact } from '@/components/home/Contact';
import { CopyEmail } from '@/components/home/CopyEmail';
import { Footer } from '@/components/home/Footer';
import { content } from '@/content';

const props = { contact: content.contact, cats: content.cats };

describe('Contact', () => {
  it('has the section heading and lede with the cat name', () => {
    const { container } = render(<Contact {...props} />);
    expect(container.querySelector('section')?.id).toBe('contact');
    expect(screen.getByRole('heading', { name: "Let's talk" })).toBeTruthy();
    expect(screen.getByText('The post office')).toBeTruthy();
    expect(
      screen.getByText(
        `Hiring for a software or AI developer? Or just want to say hi to ${content.cats[0].name}? Email is the fastest way to reach me.`,
      ),
    ).toBeTruthy();
  });
  it('never ships the plain email in server markup, but has an encoded mailto', () => {
    const html = renderToStaticMarkup(<Contact {...props} />);
    expect(html).not.toContain(content.contact.email);
    expect(html).toContain('href="mailto:');
    expect(html).toContain('id="contact-email"');
  });
  it('renders LinkedIn and GitHub in new tabs', () => {
    render(
      <Contact
        {...props}
        contact={{ ...content.contact, linkedin: 'https://l.in/x', github: 'https://github.com/x' }}
      />,
    );
    for (const name of ['LinkedIn', 'GitHub']) {
      expect(screen.getByRole('link', { name }).getAttribute('target')).toBe('_blank');
    }
  });
  it('hides the mailbox art from assistive tech', () => {
    const { container } = render(<Contact {...props} />);
    expect(container.querySelector('.home-mailbox')?.getAttribute('aria-hidden')).toBe('true');
  });
  it('has no phone-like text', () => {
    const { container } = render(<Contact {...props} />);
    expect(container.textContent).not.toMatch(/\+?\d[\d\s-]{8,}/);
  });
});

describe('CopyEmail', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  const setup = (writeText?: unknown) => {
    vi.stubGlobal('navigator', { clipboard: writeText ? { writeText } : undefined });
    return render(
      <>
        <span id="src">me@example.com</span>
        <CopyEmail sourceId="src" />
      </>,
    );
  };
  it('is hidden in server markup and visible after mount', () => {
    expect(renderToStaticMarkup(<CopyEmail sourceId="src" />)).toContain('hidden');
    setup(vi.fn());
    expect((screen.getByRole('button', { name: 'Copy email' }) as HTMLButtonElement).hidden).toBe(false);
  });
  it('copies the source text then shows Copied', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    setup(writeText);
    await act(async () => {
      fireEvent.click(screen.getByRole('button'));
    });
    expect(writeText).toHaveBeenCalledWith('me@example.com');
    expect(screen.getByRole('button').textContent).toBe('Copied');
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(screen.getByRole('button').textContent).toBe('Copy email');
  });
  it('falls back to Press Ctrl+C on rejection', async () => {
    setup(vi.fn().mockRejectedValue(new Error('no')));
    await act(async () => {
      fireEvent.click(screen.getByRole('button'));
    });
    expect(screen.getByRole('button').textContent).toBe('Press Ctrl+C');
  });
  it('falls back when clipboard is undefined', async () => {
    setup();
    await act(async () => {
      fireEvent.click(screen.getByRole('button'));
    });
    expect(screen.getByRole('button').textContent).toBe('Press Ctrl+C');
  });
});

describe('Footer', () => {
  it('starts with the copyright line', () => {
    const { container } = render(<Footer />);
    expect(container.querySelector('p')?.textContent).toBe(
      `© ${new Date().getFullYear()} ${content.profile.name}`,
    );
  });
});
