import type { Skill } from '@/content/types';
import { Bevel } from '@/components/ui/Bevel';
import { ItemSlot } from '@/components/ui/ItemSlot';

export function Inventory({ skills }: { skills: Skill[] }) {
  return (
    <section id="inventory" aria-labelledby="inventory-h">
      <h2 id="inventory-h" className="qh">
        Inventory
      </h2>
      <Bevel className="inv">
        <ul className="inv-list">
          {skills.map((s) => (
            <li key={s.name}>
              <ItemSlot color={s.color} label={s.name} count={s.years} core={s.core} />
            </li>
          ))}
        </ul>
      </Bevel>
      <p className="invnote">Gold frame: the four I reach for first. Number: years of use.</p>
    </section>
  );
}
