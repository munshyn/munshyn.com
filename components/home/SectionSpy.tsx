'use client';

import { useEffect } from 'react';

/** Marks the bar link of the section under the reading line (45% down). Writes aria-current straight to the DOM. */
export function SectionSpy({ ids }: { ids: string[] }) {
  useEffect(() => {
    const links = document.querySelectorAll<HTMLAnchorElement>('nav[aria-label="Sections"] a');
    // The hero (#top) and #beyond are not in the bar, but they own the reading line when they are under it.
    const els = ['top', ...ids, 'beyond'].map((id) => document.getElementById(id)).filter((el) => el !== null);
    const update = () => {
      let current = '';
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        current = ids[ids.length - 1];
      } else {
        let best = -Infinity;
        for (const el of els) {
          const top = el.getBoundingClientRect().top;
          if (top <= window.innerHeight * 0.45 && top > best) {
            best = top;
            current = ids.includes(el.id) ? el.id : '';
          }
        }
      }
      for (const link of links) {
        if (link.getAttribute('href') === `#${current}`) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [ids]);
  return null;
}
