'use client';

import { useEffect } from 'react';

/** Marks the bar link of the section under the reading line. Writes aria-current straight to the DOM. */
export function SectionSpy({ ids }: { ids: string[] }) {
  useEffect(() => {
    const links = document.querySelectorAll<HTMLAnchorElement>('nav[aria-label="Sections"] a');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const href = `#${entry.target.id}`;
          for (const link of links) {
            if (link.getAttribute('href') === href) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
          }
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [ids]);
  return null;
}
