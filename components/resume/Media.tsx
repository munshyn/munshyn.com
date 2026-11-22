import Image from 'next/image';
import type { Media as MediaItem } from '@/content/types';

export function Media({ media }: { media: MediaItem[] }) {
  if (media.length === 0) return null;
  return (
    <section id="photos" aria-labelledby="photos-h">
      <h2 id="photos-h" className="qh">
        Photos and video
      </h2>
      <div className="media-grid">
        {media.map((m) => (
          <figure key={m.src}>
            {m.kind === 'photo' ? (
              <Image
                src={m.src}
                alt={m.caption ?? ''}
                width={m.width}
                height={m.height}
                sizes="(max-width: 860px) 100vw, 380px"
              />
            ) : (
              <video src={m.src} width={m.width} height={m.height} controls preload="none" aria-label={m.caption} />
            )}
            {m.caption && <figcaption>{m.caption}</figcaption>}
          </figure>
        ))}
      </div>
    </section>
  );
}
