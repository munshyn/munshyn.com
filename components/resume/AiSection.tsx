import type { AIProject } from '@/content/types';
import { ProjectCard } from './ProjectCard';

export function AiSection({ ai }: { ai: AIProject[] }) {
  if (ai.length === 0) return null;
  return (
    <section id="ai" aria-labelledby="ai-h">
      <h2 id="ai-h" className="qh">
        AI experiments
      </h2>
      <div className="builds">
        {ai.map((p) => (
          <ProjectCard key={p.slug} project={p} badge={p.status === 'live' ? 'Live' : 'In progress'} />
        ))}
      </div>
    </section>
  );
}
