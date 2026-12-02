import type { Project } from '@/content/types';
import { Bevel } from '@/components/ui/Bevel';
import { IsoArt } from '@/components/ui/IsoArt';
import { buildThumb } from '@/lib/voxel/models/scenes';
import { isRealUrl } from '@/lib/url';

export function ProjectCard({ project, badge }: { project: Project; badge?: string }) {
  const links: { href: string; label: string }[] = [];
  if (isRealUrl(project.links?.live)) links.push({ href: project.links.live, label: 'Live' });
  if (isRealUrl(project.links?.repo)) links.push({ href: project.links.repo, label: 'Source' });
  return (
    <Bevel as="article" className="build">
      <div className="pic">
        <IsoArt voxels={buildThumb(project.slug)} />
      </div>
      <h3>{project.title}</h3>
      <p>{project.summary}</p>
      <ul className="tags" aria-label="Stack">
        {badge && <li className="tag">{badge}</li>}
        {project.stack.map((t) => (
          <li className="tag" key={t}>
            {t}
          </li>
        ))}
      </ul>
      {links.length > 0 && (
        <p className="build-links">
          {links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
              {l.label}
            </a>
          ))}
        </p>
      )}
    </Bevel>
  );
}
