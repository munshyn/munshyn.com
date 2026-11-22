import { renderIsoSvg } from '@/lib/voxel/iso-svg';
import type { Voxel } from '@/lib/voxel/types';

type Props = { voxels: Voxel[]; label?: string; className?: string; unit?: number };

/** Server component: the SVG string is generated from trusted model data only. */
export function IsoArt({ voxels, label, className, unit }: Props) {
  const svg = renderIsoSvg(voxels, { label, unit });
  return <span className={className} style={{ display: 'block' }} dangerouslySetInnerHTML={{ __html: svg }} />;
}
