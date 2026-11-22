import type { Content } from '@/content/types';
import { SITE_URL, siteLabel } from '@/lib/site';

export function SiteNav({ content }: { content: Content }) {
  return (
    <nav aria-label="Site" className="topnav">
      <span>{siteLabel(SITE_URL, content.profile.shortName)}</span>
      <span className="flex items-center">
        <span className="topnav-links">
          <a href="/resume#builds">Projects</a>
          <a href="/resume#quests">Experience</a>
          {content.media.length > 0 && <a href="/resume#photos">Photos</a>}
        </span>
        <a className="topnav-contact" href="/resume#contact">
          Contact
        </a>
      </span>
    </nav>
  );
}
