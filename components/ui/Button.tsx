import type { AnchorHTMLAttributes, ReactNode } from 'react';

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string;
  variant: 'lantern' | 'stone';
  children?: ReactNode;
};

export function Button({ href, variant, className = '', children, ...rest }: Props) {
  const cls = `btn ${variant === 'stone' ? 'btn-stone' : ''} ${className}`.replace(/\s+/g, ' ').trim();
  return (
    <a href={href} className={cls} {...rest}>
      {children}
    </a>
  );
}
