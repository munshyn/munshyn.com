import type { Role } from '@/content/types';
import { Bevel } from '@/components/ui/Bevel';
import { monthLabel, yearLabel } from './format';

export function QuestLog({ roles }: { roles: Role[] }) {
  return (
    <section id="quests" aria-labelledby="quests-h">
      <h2 id="quests-h" className="qh">
        Quest log
      </h2>
      <div className="questlog">
        {roles.map((r) => (
          <Bevel as="article" className="qrole" key={`${r.company}-${r.start}`}>
            <div className="when">
              {yearLabel(r.start)} to {yearLabel(r.end)}
              <small>
                {monthLabel(r.start)} to {monthLabel(r.end)}
              </small>
            </div>
            <div>
              <h3>
                {r.title} at {r.company}
              </h3>
              <ul>
                {r.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
          </Bevel>
        ))}
      </div>
    </section>
  );
}
