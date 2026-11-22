import type { AnchorHTMLAttributes } from 'react';
import type { Contact } from '@/content/types';
import { Button } from '@/components/ui/Button';
import { EmailLink } from './EmailLink';

const real = (v?: string): v is string => !!v && !v.trim().startsWith('TODO');

export function ContactLinks({ contact, variant }: { contact: Contact; variant: 'buttons' | 'list' }) {
  const asButtons = variant === 'buttons';
  const linkClass = asButtons ? '' : 'underline underline-offset-4 hover:text-lantern';
  const items: { key: string; node: React.ReactNode }[] = [];

  if (real(contact.email)) {
    items.push({
      key: 'email',
      node: (
        <EmailLink email={contact.email} variant={asButtons ? 'lantern' : undefined} className={linkClass}>
          Email me
        </EmailLink>
      ),
    });
  }

  const ext = (
    key: string,
    href: string,
    label: string,
    event: string,
    extra: AnchorHTMLAttributes<HTMLAnchorElement> = {},
  ) => {
    const props = { 'data-umami-event': event, ...extra };
    items.push({
      key,
      node: asButtons ? (
        <Button href={href} variant="stone" {...props}>
          {label}
        </Button>
      ) : (
        <a href={href} className={linkClass} {...props}>
          {label}
        </a>
      ),
    });
  };

  const blank = { target: '_blank', rel: 'noopener noreferrer' };
  if (real(contact.linkedin)) ext('linkedin', contact.linkedin, 'LinkedIn', 'contact-linkedin', blank);
  if (real(contact.github)) ext('github', contact.github, 'GitHub', 'contact-github', blank);
  if (real(contact.resumeUrl)) ext('resume', contact.resumeUrl, 'Résumé PDF', 'resume-download', { download: true });

  return asButtons ? (
    <div className="flex flex-wrap gap-3">
      {items.map((i) => (
        <span key={i.key} style={{ display: 'contents' }}>
          {i.node}
        </span>
      ))}
    </div>
  ) : (
    <ul className="flex flex-col gap-2">
      {items.map((i) => (
        <li key={i.key}>{i.node}</li>
      ))}
    </ul>
  );
}
