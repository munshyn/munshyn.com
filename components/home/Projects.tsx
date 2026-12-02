import type { Project } from '@/content/types';
import { Section } from './Section';
import { ProjectCard } from './ProjectCard';

export function Projects({ projects }: { projects: Project[] }) {
  return (
    <Section id="projects" kicker="The builds yard" title="Side projects">
      <div className="home-projects">
        {projects.map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
      </div>
    </Section>
  );
}
