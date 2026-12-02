import type { Content } from '@/content/types';
import { TOWN } from './layout';

export type DistrictId =
  | 'rooftop'
  | 'market'
  | 'plaza'
  | 'exchange'
  | 'builds'
  | 'darkroom'
  | 'cafe'
  | 'lab'
  | 'tower';
export type District = { id: DistrictId; name: string; color: string; phase: 2 | 3; glyph: string };

/** Hotbar order. The lab is last and only shown when AI projects exist. */
export const DISTRICTS: District[] = [
  { id: 'rooftop', name: 'Rooftop', color: '#C9A36A', phase: 2, glyph: 'R' },
  { id: 'plaza', name: 'Plaza', color: '#8CA0A4', phase: 2, glyph: 'P' },
  { id: 'market', name: 'Market Street', color: '#E8475F', phase: 2, glyph: 'M' },
  { id: 'exchange', name: 'The Exchange', color: '#3FB8C9', phase: 3, glyph: 'E' },
  { id: 'builds', name: 'Builds Yard', color: '#B5523B', phase: 2, glyph: 'B' },
  { id: 'darkroom', name: 'Darkroom', color: '#7A2A2A', phase: 3, glyph: 'D' },
  { id: 'cafe', name: 'Cat Café', color: '#E0B040', phase: 3, glyph: 'C' },
  { id: 'tower', name: 'Signal Tower', color: '#1F4552', phase: 2, glyph: 'T' },
  { id: 'lab', name: 'The Lab', color: '#4E8E8E', phase: 3, glyph: 'L' },
];

export function hotbarDistricts(content: Pick<Content, 'ai'>): District[] {
  return DISTRICTS.filter((d) => d.id !== 'lab' || content.ai.length > 0);
}

export function districtAt(x: number, z: number): DistrictId | null {
  for (const d of DISTRICTS) {
    const r = TOWN.districts[d.id];
    if (x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1) return d.id;
  }
  return null;
}
