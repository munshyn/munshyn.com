import Image from 'next/image';
import type { CatPhoto } from '@/content/types';
import { Bevel } from '@/components/ui/Bevel';

export function Cats({ cats }: { cats: CatPhoto[] }) {
  return (
    <section id="cats" aria-labelledby="cats-h">
      <h2 id="cats-h" className="qh">
        My cat
      </h2>
      <div className="cats-grid">
        {cats.map((c) => (
          <Bevel key={c.src} className="cat-photo">
            <Image src={c.src} alt={c.alt} width={c.width} height={c.height} sizes="(max-width: 860px) 100vw, 560px" />
          </Bevel>
        ))}
      </div>
    </section>
  );
}
