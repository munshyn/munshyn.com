import { Bevel } from '@/components/ui/Bevel';
import type { Now, Profile } from '@/content/types';
import { Section } from './Section';
import { monthLabel } from './format';

export function About({ profile, now }: { profile: Profile; now: Now }) {
  return (
    <Section id="about" kicker="The rooftop" title="How I work, and what I'm up to">
      <div className="home-two">
        <Bevel as="div" className="home-panel">
          {profile.howIWork.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </Bevel>
        <Bevel as="div" className="home-panel home-now">
          <dl>
            {now.items.map((i) => (
              <div key={i.label}>
                <dt>{i.label}</dt>
                <dd>{i.value}</dd>
              </div>
            ))}
          </dl>
          <p className="home-updated">Updated {monthLabel(now.updated)}</p>
        </Bevel>
      </div>
    </Section>
  );
}
