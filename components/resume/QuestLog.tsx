import type { Role } from '@/content/types';
import { Bevel } from '@/components/ui/Bevel';
import { groupRoles, rangeLabel } from './format';

const SHOWN = 3;

function Highlights({ items }: { items: string[] }) {
  return (
    <>
      <ul>
        {items.slice(0, SHOWN).map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      {items.length > SHOWN && (
        <details>
          <summary>Show more</summary>
          <ul>
            {items.slice(SHOWN).map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}

export function QuestLog({ roles }: { roles: Role[] }) {
  return (
    <section id="quests" aria-labelledby="quests-h">
      <h2 id="quests-h" className="qh">
        Experience <span className="qh-kicker">Quest log</span>
      </h2>
      <div className="questlog">
        {groupRoles(roles).map((g) => (
          <Bevel as="article" className="qrole" key={`${g.company}-${g.start}`}>
            <header className="qcompany">
              <h3>{g.company}</h3>
              <span className="when">{rangeLabel(g.start, g.end)}</span>
            </header>
            {g.roles.map((r) => (
              <div className="qpos" key={`${r.title}-${r.start}`}>
                <h4>
                  {r.title} <span className="when">{rangeLabel(r.start, r.end)}</span>
                </h4>
                <Highlights items={r.highlights} />
              </div>
            ))}
          </Bevel>
        ))}
      </div>
    </section>
  );
}
