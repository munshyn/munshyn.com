export type Quality = 'low' | 'high';

export function initialQuality(h: {
  deviceMemory?: number;
  hardwareConcurrency?: number;
  isMobile: boolean;
  reducedMotion: boolean;
}): Quality {
  if (!h.isMobile) return 'high';
  const lowMem = h.deviceMemory !== undefined && h.deviceMemory <= 4;
  const lowCores = h.hardwareConcurrency !== undefined && h.hardwareConcurrency <= 4;
  return lowMem || lowCores ? 'low' : 'high';
}
