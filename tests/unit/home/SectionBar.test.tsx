import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SectionBar } from '@/components/home/SectionBar';

let callback: IntersectionObserverCallback;
const disconnect = vi.fn();
const observe = vi.fn();

beforeEach(() => {
  disconnect.mockClear();
  observe.mockClear();
  class FakeObserver {
    constructor(cb: IntersectionObserverCallback) {
      callback = cb;
    }
    observe = observe;
    disconnect = disconnect;
    unobserve = vi.fn();
    takeRecords = () => [];
  }
  vi.stubGlobal('IntersectionObserver', FakeObserver);
});
afterEach(() => vi.unstubAllGlobals());

function fire(id: string) {
  const target = document.getElementById(id) as Element;
  act(() => {
    callback([{ isIntersecting: true, target } as IntersectionObserverEntry], {} as IntersectionObserver);
  });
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

  it('marks only the intersecting section link as current', () => {
    for (const id of ['work', 'projects', 'about', 'stack', 'contact']) {
      const s = document.createElement('section');
      s.id = id;
      document.body.appendChild(s);
    }
    const { container } = render(<SectionBar name="Husny" />);
    fire('work');
    fire('stack');
    const current = [...container.querySelectorAll('a[aria-current="true"]')];
    expect(current.map((a) => a.getAttribute('href'))).toEqual(['#stack']);
  });

  it('disconnects on unmount', () => {
    const { unmount } = render(<SectionBar name="Husny" />);
    expect(disconnect).not.toHaveBeenCalled();
    unmount();
    expect(disconnect).toHaveBeenCalled();
  });
});
