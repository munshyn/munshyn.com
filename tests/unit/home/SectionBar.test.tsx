import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SectionBar } from '@/components/home/SectionBar';

const IDS = ['top', 'work', 'projects', 'about', 'beyond', 'stack', 'contact'];
let tops: Record<string, number> = {};

beforeEach(() => {
  tops = {};
  for (const id of IDS) {
    const s = document.createElement('section');
    s.id = id;
    s.getBoundingClientRect = () => ({ top: tops[id] ?? 9999 }) as DOMRect;
    document.body.appendChild(s);
  }
  vi.stubGlobal('innerHeight', 800);
  vi.stubGlobal('scrollY', 0);
  Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, get: () => 5000 });
});
afterEach(() => {
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
  delete (document.documentElement as { scrollHeight?: number }).scrollHeight;
});

function scroll(positions: Record<string, number>, y = 0) {
  tops = positions;
  vi.stubGlobal('scrollY', y);
  act(() => {
    window.dispatchEvent(new Event('scroll'));
  });
}
/** Reading line is at 360px (45% of 800): a section whose top is above it owns it. */
const under = (id: string) => ({ [id]: 100 });
function current(container: HTMLElement) {
  return [...container.querySelectorAll('a[aria-current="true"]')].map((a) => a.getAttribute('href'));
}

describe('SectionBar', () => {
  it('lists the home link then the five sections in order', () => {
    const { container } = render(<SectionBar name="Husny" />);
    const nav = container.querySelector('nav');
    expect(nav?.getAttribute('aria-label')).toBe('Sections');
    expect(nav?.className).toBe('hbar');
    const links = [...container.querySelectorAll('a')].map((a) => [a.textContent, a.getAttribute('href')]);
    expect(links).toEqual([
      ['Husny', '#top'],
      ['Work', '#work'],
      ['Projects', '#projects'],
      ['About', '#about'],
      ['Stack', '#stack'],
      ['Contact', '#contact'],
    ]);
  });

  it('marks only the section under the reading line as current', () => {
    const { container } = render(<SectionBar name="Husny" />);
    scroll(under('work'));
    scroll(under('stack'));
    expect(current(container)).toEqual(['#stack']);
  });

  it('marks contact at the page bottom even though it never reaches the reading line', () => {
    const { container } = render(<SectionBar name="Husny" />);
    scroll({ stack: -400, contact: 600 }, 4200);
    expect(current(container)).toEqual(['#contact']);
  });

  it('clears the bar when the hero or the unlisted beyond section is under the line', () => {
    const { container } = render(<SectionBar name="Husny" />);
    scroll(under('about'));
    expect(current(container)).toEqual(['#about']);
    scroll(under('beyond'));
    expect(current(container)).toEqual([]);
    scroll(under('work'));
    scroll(under('top'));
    expect(current(container)).toEqual([]);
  });

  it('stops listening on unmount', () => {
    const remove = vi.spyOn(window, 'removeEventListener');
    const { unmount } = render(<SectionBar name="Husny" />);
    unmount();
    expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function));
    remove.mockRestore();
  });
});
