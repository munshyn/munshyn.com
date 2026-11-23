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

export type QualitySetting = 'auto' | Quality;

/** The tier actually used: an explicit setting wins, 'auto' follows the detected (and demoted) tier. */
export function resolveQuality(setting: QualitySetting, detected: Quality): Quality {
  return setting === 'auto' ? detected : setting;
}

/** Number of lantern point lights. Constant per tier so materials never recompile as the cat walks. */
export const LANTERN_LIGHTS = 6;

export type QualityConfig = {
  dpr: [number, number];
  shadows: boolean;
  shadowMap: number;
  bloom: boolean;
  pointLights: number;
};

export function qualityConfig(q: Quality, isMobile: boolean): QualityConfig {
  if (q === 'low') return { dpr: [1, 1.5], shadows: false, shadowMap: 0, bloom: false, pointLights: 0 };
  return { dpr: [1, 2], shadows: true, shadowMap: isMobile ? 1024 : 2048, bloom: true, pointLights: LANTERN_LIGHTS };
}

type V3 = [number, number, number];

/** The n lanterns nearest to `from`, nearest first (squared distance; fewer when fewer exist). */
export function nearestLanterns(all: V3[], from: V3, n: number): V3[] {
  const d = (p: V3) => (p[0] - from[0]) ** 2 + (p[1] - from[1]) ** 2 + (p[2] - from[2]) ** 2;
  return all
    .map((p) => [d(p), p] as const)
    .sort((a, b) => a[0] - b[0])
    .slice(0, n)
    .map(([, p]) => p);
}
