import type { Cat } from '@/content/types';
import { Bevel } from '@/components/ui/Bevel';
import { IsoArt } from '@/components/ui/IsoArt';
import { catPortrait } from '@/lib/voxel/models/scenes';

export function Cats({ cats }: { cats: Cat[] }) {
  return (
    <section id="cats" aria-labelledby="cats-h">
      <h2 id="cats-h" className="qh">
        {cats.length > 1 ? 'My cats' : 'My cat'}
      </h2>
      <div className="cats-grid">
        {cats.map((c) => (
          <Bevel key={c.name} className="cat-card">
            <div className="cat-art">
              <IsoArt
                voxels={catPortrait(c.coat)}
                label={c.coat ? `${c.name} in blocks` : `${c.name}, a silver tabby Scottish Fold in blocks`}
              />
            </div>
            <p className="cat-name">{c.name}</p>
          </Bevel>
        ))}
      </div>
    </section>
  );
}
