import { Bevel } from '@/components/ui/Bevel';
import { IsoArt } from '@/components/ui/IsoArt';
import type { Cat, Media } from '@/content/types';
import { catNap } from '@/lib/voxel/models/yard';
import { Section } from './Section';

export function Beyond({ cats, media, photography }: { cats: Cat[]; media: Media[]; photography?: string }) {
  const cat = cats[0];
  const photos = media.filter((m) => m.kind === 'photo').slice(0, 3);
  const hasPhotos = photos.length > 0;
  return (
    <Section id="beyond" kicker="The darkroom" title="Away from the keyboard">
      <div className={hasPhotos ? 'home-beyond' : 'home-beyond home-beyond-solo'}>
        {cat && (
          <Bevel as="div" className="home-catcard">
            <div className="home-cat-pic">
              <IsoArt voxels={catNap(cat.coat)} />
            </div>
            <h3>{cat.name}</h3>
            <p>Lives here too. She&apos;s the one you&apos;ll play as in the 3D town.</p>
          </Bevel>
        )}
        {(hasPhotos || photography) && (
          <div className="home-beyond-photos">
            {photography && <p className="home-photography">{photography}</p>}
            {hasPhotos && (
              <div className="home-photos">
                {photos.map((p) => (
                  <figure className="home-photo" key={p.src}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.src} width={p.width} height={p.height} alt={p.caption ?? ''} loading="lazy" />
                  </figure>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Section>
  );
}
