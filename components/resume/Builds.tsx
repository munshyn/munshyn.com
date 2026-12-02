import type { Project } from '@/content/types';
import { ProjectCard } from './ProjectCard';

export function Builds({ projects }: { projects: Project[] }) {
  return (
    <section id="builds" aria-labelledby="builds-h">
      <h2 id="builds-h" className="qh">
        Projects <span className="qh-kicker">Builds</span>
      </h2>
      <div className="builds">
        {projects.map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
      </div>
    </section>
  );
}
