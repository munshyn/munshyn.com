import type { Skill, SkillGroup } from '@/content/types';
import { Bevel } from '@/components/ui/Bevel';
import { ItemSlot } from '@/components/ui/ItemSlot';

const GROUPS: { id: SkillGroup; label: string }[] = [
  { id: 'frontend', label: 'Frontend' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'backend', label: 'Backend' },
  { id: 'data', label: 'Data' },
  { id: 'tools', label: 'Tools' },
  { id: 'ai', label: 'AI' },
];

export function Inventory({ skills }: { skills: Skill[] }) {
  return (
    <section id="inventory" aria-labelledby="inventory-h">
      <h2 id="inventory-h" className="qh">
        Skills <span className="qh-kicker">Inventory</span>
      </h2>
      <p className="invnote">Gold frame: the four I reach for first. Number: years of use.</p>
      <Bevel className="inv">
        {GROUPS.map(({ id, label }) => {
          const items = skills.filter((s) => s.group === id);
          if (items.length === 0) return null;
          return (
            <div key={id} className="inv-group-block">
              <h3 className="inv-group">{label}</h3>
              <ul className="inv-list">
                {items.map((s) => (
                  <li key={s.name}>
                    <ItemSlot color={s.color} label={s.name} count={s.years} core={s.core} />
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </Bevel>
    </section>
  );
}
