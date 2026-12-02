import type { ReactNode } from 'react';
import { SkyLife } from '@/components/landing/SkyLife';

export function SkyBackdrop({
  children,
  className = '',
  life = false,
}: {
  children?: ReactNode;
  className?: string;
  life?: boolean;
}) {
  return (
    <div className={`sky ${className}`.trim()}>
      {life ? (
        <SkyLife />
      ) : (
        <>
          <span className="sky-star" style={{ left: '12%', top: '9%' }} aria-hidden="true" />
          <span className="sky-star" style={{ left: '47%', top: '14%' }} aria-hidden="true" />
          <span className="sky-star" style={{ left: '83%', top: '6%' }} aria-hidden="true" />
          <span className="sky-cloud" style={{ left: '58%', top: '20%' }} aria-hidden="true" />
          <span className="sky-cloud" style={{ left: '86%', top: '30%' }} aria-hidden="true" />
        </>
      )}
      <div className="sky-content">{children}</div>
    </div>
  );
}
