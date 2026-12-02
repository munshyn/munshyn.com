import type { Story } from '@/content/types';
import { Section } from './Section';
import { StoryCard } from './StoryCard';

const BELT_TITLE = 'Jobs that retry instead of failing';

export function Work({ stories }: { stories: Story[] }) {
  return (
    <Section id="work" kicker="The workshop" title="Things I've built">
      <p className="home-lede">
        Most of my work so far has been in fintech, where software has to be right every time. That habit comes with me to
        whatever I build next.
      </p>
      <div className="home-cards">
        {stories.map((s) => (
          <StoryCard key={s.title} story={s} belt={s.title === BELT_TITLE} />
        ))}
      </div>
    </Section>
  );
}
