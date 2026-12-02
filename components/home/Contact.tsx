import { Button } from '@/components/ui/Button';
import { EmailLink } from '@/components/contact/EmailLink';
import type { Cat, Contact as ContactData } from '@/content/types';
import { CopyEmail } from './CopyEmail';
import { Section } from './Section';

const real = (v?: string): v is string => !!v && !v.trim().startsWith('TODO');
const blank = { target: '_blank', rel: 'noopener noreferrer' } as const;

export function Contact({ contact, cats }: { contact: ContactData; cats: Cat[] }) {
  const cat = cats[0]?.name ?? 'my cat';
  return (
    <Section id="contact" kicker="The post office" title="Let's talk">
      <div className="home-post">
        <div>
          <p className="home-lede">
            Hiring for a software or AI developer? Or just want to say hi to {cat}? Email is the fastest way to reach
            me.
          </p>
          {real(contact.email) && (
            <div className="home-mailrow">
              <EmailLink email={contact.email} id="contact-email" className="home-mail" />
              <CopyEmail sourceId="contact-email" />
            </div>
          )}
          <div className="home-ctas">
            {real(contact.linkedin) && (
              <Button href={contact.linkedin} variant="stone" data-umami-event="contact-linkedin" {...blank}>
                LinkedIn
              </Button>
            )}
            {real(contact.github) && (
              <Button href={contact.github} variant="stone" data-umami-event="contact-github" {...blank}>
                GitHub
              </Button>
            )}
          </div>
        </div>
        <div className="home-mailbox" aria-hidden="true">
          <div className="home-mailbox-top" />
          <div className="home-mailbox-flag" />
          <div className="home-mailbox-leg" />
        </div>
      </div>
    </Section>
  );
}
