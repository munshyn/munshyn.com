import type { Project } from '@/content/types';
import { Bevel } from '@/components/ui/Bevel';
import { IsoArt } from '@/components/ui/IsoArt';
import { buildThumb } from '@/lib/voxel/models/scenes';
import { isRealUrl } from '@/lib/url';

export function ProjectCard({ project }: { project: Project }) {
  const links: { href: string; label: string }[] = [];
  if (isRealUrl(project.links?.repo)) links.push({ href: project.links.repo, label: 'Code' });
  if (isRealUrl(project.links?.live)) links.push({ href: project.links.live, label: 'Live' });
  const { image } = project;
  return (
    <Bevel as="article" className="home-proj">
      <div className="home-proj-pic">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image.src} width={image.width} height={image.height} alt={image.alt} loading="lazy" />
        ) : (
          <IsoArt voxels={buildThumb(project.slug)} />
        )}
      </div>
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
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
              {l.label}
            </a>
          ))}
        </p>
      )}
    </Bevel>
  );
}
