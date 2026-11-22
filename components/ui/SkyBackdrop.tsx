import type { ReactNode } from 'react';

export function SkyBackdrop({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return (
    <div className={`sky ${className}`.trim()}>
      <span className="sky-cloud" style={{ left: '58%', top: '20%' }} aria-hidden="true" />
      <span className="sky-cloud" style={{ left: '86%', top: '30%' }} aria-hidden="true" />
      <div className="sky-content">{children}</div>
    </div>
  );
}
