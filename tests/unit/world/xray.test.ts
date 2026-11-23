import { describe, expect, it } from 'vitest';
import { AlwaysStencilFunc, GreaterDepth, KeepStencilOp, NotEqualStencilFunc, ReplaceStencilOp } from 'three';
import { CAT_STENCIL_MARK, CAT_STENCIL_REF, makeXrayMaterial } from '@/world/scene/xray';

describe('cat x-ray material', () => {
  it('only draws where occluded and never writes depth', () => {
    const m = makeXrayMaterial();
    expect(m.depthFunc).toBe(GreaterDepth);
    expect(m.depthWrite).toBe(false);
    expect(m.transparent).toBe(true);
    expect(m.opacity).toBeCloseTo(0.45);
  });

  it('is masked by the stencil the visible cat writes, and never writes stencil itself', () => {
    const m = makeXrayMaterial();
    expect(m.stencilWrite).toBe(true); // three enables the stencil test through this flag
    expect(m.stencilFunc).toBe(NotEqualStencilFunc);
    expect(m.stencilRef).toBe(CAT_STENCIL_REF);
    expect([m.stencilFail, m.stencilZFail, m.stencilZPass]).toEqual([KeepStencilOp, KeepStencilOp, KeepStencilOp]);
  });

  it('the visible cat stamps the same ref wherever it passes the depth test', () => {
    expect(CAT_STENCIL_MARK).toEqual({
      stencilWrite: true,
      stencilRef: CAT_STENCIL_REF,
      stencilFunc: AlwaysStencilFunc,
      stencilZPass: ReplaceStencilOp,
    });
  });
});
