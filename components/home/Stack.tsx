import type { Skill, SkillGroup } from '@/content/types';
import { Section } from './Section';

const GROUPS: { title: string; groups: SkillGroup[] }[] = [
  { title: 'Front end and mobile', groups: ['frontend', 'mobile'] },
  { title: 'Back end and data', groups: ['backend', 'data'] },
  { title: 'Tools', groups: ['tools'] },
  { title: 'AI', groups: ['ai'] },
];

export function Stack({ skills }: { skills: Skill[] }) {
  const featured = skills.filter((s) => s.featured);
  return (
    <Section id="stack" kicker="The toolbox" title="What I work with">
      <div className="home-stack">
        {GROUPS.map((g) => {
          const items = featured.filter((s) => g.groups.includes(s.group));
          if (items.length === 0) return null;
          return (
            <div key={g.title} className="home-stack-group">
              <h3>{g.title}</h3>
              <ul>
                {items.map((s) => (
                  <li key={s.name} className="home-slot">
                    <i aria-hidden="true" style={{ background: s.color }} />
                    {s.name}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
