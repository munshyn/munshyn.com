import type { Cat, Contact } from '@/content/types';
import { Bevel } from '@/components/ui/Bevel';
import { IsoArt } from '@/components/ui/IsoArt';
import { catNap } from '@/lib/voxel/models/yard';
import { ContactLinks } from '@/components/contact/ContactLinks';

type Props = { contact: Contact; languages: string[]; cats: Cat[] };

export function ContactBlock({ contact, languages, cats }: Props) {
  return (
    <section id="contact" aria-labelledby="contact-h">
      {/* Outside the Bevel: its clip-path would cut the cat off at the top edge. */}
      {cats.length > 0 && (
        <div className="contact-cat" aria-hidden="true">
          <IsoArt voxels={catNap(cats[0]?.coat)} />
        </div>
      )}
      <Bevel className="contact">
        <div>
          <h2 id="contact-h">Hiring? Say hi.</h2>
          <p>Open to software and AI engineering roles. I work in {languages.join(' and ')}.</p>
        </div>
        <ContactLinks contact={contact} variant="buttons" />
      </Bevel>
    </section>
  );
}
