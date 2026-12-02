import type { Achievement, Education as EducationEntry } from '@/content/types';
import { Bevel } from '@/components/ui/Bevel';

export function Education({
  education,
  achievements,
}: {
  education: EducationEntry[];
  achievements: Achievement[];
}) {
  return (
    <section id="education" aria-labelledby="education-h">
      <h2 id="education-h" className="qh">
        Education <span className="qh-kicker">Achievements</span>
      </h2>
      <Bevel className="edu">
        <ul className="edu-list">
          {education.map((e) => (
            <li key={e.school}>
              <b>{e.school}</b>
              <span>
                {e.degree}, {e.start}–{e.end}
              </span>
              <span className="edu-grade">{e.grade}</span>
            </li>
          ))}
        </ul>
        <ul className="adv-list">
          {achievements.map((a) => (
            <li key={a.title}>
              <span className="adv-glyph" data-tone={a.tone} aria-hidden="true">
                {a.glyph}
              </span>
              <span>
                <b>{a.title}</b> {a.detail}
              </span>
            </li>
          ))}
        </ul>
      </Bevel>
    </section>
  );
}
