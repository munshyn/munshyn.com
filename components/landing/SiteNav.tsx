import type { Content } from '@/content/types';

export function SiteNav({ content }: { content: Content }) {
  return (
    <nav aria-label="Site" className="topnav">
      <span>husny.dev</span>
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
