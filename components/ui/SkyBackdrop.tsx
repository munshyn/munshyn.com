import type { ReactNode } from 'react';

export function SkyBackdrop({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return (
    <div className={`sky ${className}`.trim()}>
      <span className="sky-cloud" style={{ left: '14%', top: '22%' }} aria-hidden="true" />
      <span className="sky-cloud" style={{ left: '68%', top: '12%' }} aria-hidden="true" />
      <div className="sky-content">{children}</div>
    </div>
  );
}
