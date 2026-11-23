import { describe, expect, it } from 'vitest';
import { GreaterDepth } from 'three';
import { makeXrayMaterial } from '@/world/scene/xray';

describe('cat x-ray material', () => {
  it('only draws where occluded and never writes depth', () => {
    const m = makeXrayMaterial();
    expect(m.depthFunc).toBe(GreaterDepth);
    expect(m.depthWrite).toBe(false);
    expect(m.transparent).toBe(true);
    expect(m.opacity).toBeCloseTo(0.45);
  });
});
