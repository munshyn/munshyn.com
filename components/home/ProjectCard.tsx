import type { Project } from '@/content/types';
import { Bevel } from '@/components/ui/Bevel';
import { isRealUrl } from '@/lib/url';

export function ProjectCard({ project }: { project: Project }) {
  const links: { href: string; label: string; primary: boolean }[] = [];
  if (isRealUrl(project.links?.repo)) links.push({ href: project.links.repo, label: 'View code', primary: true });
  if (isRealUrl(project.links?.live)) links.push({ href: project.links.live, label: 'Live site', primary: false });
  return (
    <Bevel as="article" className="home-proj">
      <p className="home-proj-year">{project.year}</p>
      <h3>{project.title}</h3>
      <p>{project.summary}</p>
      <ul className="home-tags" aria-label="Stack">
        {project.stack.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      {links.length > 0 && (
        <p className="home-proj-links">
          {links.map((l) => (
            <a
              key={l.href}
              className={l.primary ? 'btn home-proj-btn' : 'btn btn-stone home-proj-btn'}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {l.label}
              <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                <path d="M4 1h7v7H9V4.4L2.7 10.7 1.3 9.3 7.6 3H4z" />
              </svg>
            </a>
          ))}
        </p>
      )}
    </Bevel>
  );
}
