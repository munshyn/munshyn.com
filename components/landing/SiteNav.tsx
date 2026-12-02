import type { Content } from '@/content/types';
import { SITE_URL, siteLabel } from '@/lib/site';

export function SiteNav({ content }: { content: Content }) {
  return (
    <nav aria-label="Site" className="topnav">
      <span>{siteLabel(SITE_URL, content.profile.shortName)}</span>
      <span className="flex items-center">
        <span className="topnav-links">
          <a href="#work">Work</a>
          <a href="#projects">Projects</a>
          {content.media.some((m) => m.kind === 'photo') && <a href="#beyond">Photos</a>}
        </span>
        <a className="topnav-contact" href="#contact">
          Contact
        </a>
      </span>
    </nav>
  );
}
