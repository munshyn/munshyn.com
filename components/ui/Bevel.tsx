import type { ReactNode } from 'react';

type Props = {
  as?: 'div' | 'section' | 'article';
  className?: string;
  children?: ReactNode;
};

export function Bevel({ as: Tag = 'div', className = '', children }: Props) {
  return <Tag className={`bevel ${className}`.trim()}>{children}</Tag>;
}
