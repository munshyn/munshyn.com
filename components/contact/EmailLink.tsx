import type { ReactNode } from 'react';
import { encodeEmail } from '@/lib/email';

type Props = {
  email: string;
  /** Plain text label; defaults to the encoded address. */
  children?: string;
  className?: string;
  variant?: 'lantern' | 'stone';
  id?: string;
};

const escapeAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function EmailLink({ email, children, className = '', variant, id }: Props): ReactNode {
  const encoded = encodeEmail(email);
  const classes = [variant ? `btn ${variant === 'stone' ? 'btn-stone' : ''}` : '', className]
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  const label = children !== undefined ? escapeText(children) : encoded;
  const html =
    `<a href="mailto:${encoded}"` +
    (id ? ` id="${escapeAttr(id)}"` : '') +
    (classes ? ` class="${escapeAttr(classes)}"` : '') +
    ` data-umami-event="contact-email">${label}</a>`;
  return <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: html }} />;
}

function escapeText(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
