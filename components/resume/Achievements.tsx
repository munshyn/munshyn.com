import type { Achievement } from '@/content/types';
import { Bevel } from '@/components/ui/Bevel';

export function Achievements({ achievements }: { achievements: Achievement[] }) {
  return (
    <section id="achievements" aria-labelledby="achievements-h">
      <h2 id="achievements-h" className="qh">
        Achievements
      </h2>
      <div className="adv">
        {achievements.map((a) => (
          <Bevel key={a.title} className="toastq">
            <span className="adv-glyph" data-tone={a.tone} aria-hidden="true">
              {a.glyph}
            </span>
            <div>
              <b>{a.title}</b>
              <span>{a.detail}</span>
            </div>
          </Bevel>
        ))}
      </div>
    </section>
  );
}
