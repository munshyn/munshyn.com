import type { Contact } from '@/content/types';
import { Bevel } from '@/components/ui/Bevel';
import { ContactLinks } from '@/components/contact/ContactLinks';

export function ContactBlock({ contact, languages }: { contact: Contact; languages: string[] }) {
  return (
    <section id="contact" aria-labelledby="contact-h">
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
