import type { ReactNode } from 'react';

export function Section({
  id,
  kicker,
  title,
  children,
  className,
}: {
  id: string;
  kicker: string;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={className ? `hsec ${className}` : 'hsec'}>
      <p className="hsec-kicker">{kicker}</p>
      <h2 id={`${id}-h`}>{title}</h2>
      {children}
    </section>
  );
}
