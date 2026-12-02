import { profile } from '@/content/profile';
import { projects as allProjects } from '@/content/projects';
import type { Project } from '@/content/types';
import { isRealUrl } from '@/lib/url';

export function Footer({ projects = allProjects }: { projects?: Project[] }) {
  const repo = projects.find((p) => p.slug === 'this-site')?.links?.repo;
  return (
    <footer className="home-footer">
      <p>
        © {new Date().getFullYear()} {profile.name}
      </p>
      <p>
        Built with Next.js and React Three Fiber.{' '}
        {isRealUrl(repo) ? (
          <a href={repo} target="_blank" rel="noopener noreferrer">
            Source code
          </a>
        ) : (
          'Source code'
        )}{' '}
        is public.
      </p>
      <p>Photos and block art by Husny.</p>
      <p>Fonts: Jersey 15 and IBM Plex Mono (SIL Open Font License)</p>
    </footer>
  );
}
