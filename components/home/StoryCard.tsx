import { Bevel } from '@/components/ui/Bevel';
import type { Story } from '@/content/types';
import { RetryBelt } from './RetryBelt';

export function StoryCard({ story, belt = false }: { story: Story; belt?: boolean }) {
  return (
    <Bevel as="article" className="home-card">
      <h3>{story.title}</h3>
      {belt ? <RetryBelt /> : null}
      <dl>
        <div>
          <dt>Problem</dt>
          <dd>{story.problem}</dd>
        </div>
        <div>
          <dt>What I did</dt>
          <dd>{story.did}</dd>
        </div>
        <div>
          <dt>Result</dt>
          <dd>{story.result}</dd>
        </div>
      </dl>
      <p className="stackline">{story.stack.join(' · ')}</p>
    </Bevel>
  );
}
