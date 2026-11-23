import { AlwaysStencilFunc, GreaterDepth, KeepStencilOp, MeshBasicMaterial, NotEqualStencilFunc, ReplaceStencilOp } from 'three'

/** Stencil value the visible cat writes; the x-ray silhouette refuses to draw over it. */
export const CAT_STENCIL_REF = 1

/**
 * Material props for the VISIBLE cat parts: every pixel that passes the depth test stamps the
 * stencil buffer, marking "the cat is really here". Needs `gl={{ stencil: true }}` on the Canvas
 * (and `stencilBuffer` on the post-processing composer).
 */
export const CAT_STENCIL_MARK = {
  stencilWrite: true,
  stencilRef: CAT_STENCIL_REF,
  stencilFunc: AlwaysStencilFunc,
  stencilZPass: ReplaceStencilOp,
} as const

/**
 * Flat see-through-walls silhouette for the cat: drawn only where something nearer hides it
 * (GreaterDepth) AND where the visible cat did not draw (stencil NotEqual 1), so overlapping cat
 * parts never get a cream overlay. Never writes depth, and is pulled slightly toward the camera.
 */
export function makeXrayMaterial(): MeshBasicMaterial {
  return new MeshBasicMaterial({
    color: '#FFE9A8',
    transparent: true,
    opacity: 0.45,
    depthTest: true,
    depthWrite: false,
    depthFunc: GreaterDepth,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    toneMapped: false,
    stencilWrite: true, // enables the stencil test; the ops below keep it read-only
    stencilRef: CAT_STENCIL_REF,
    stencilFunc: NotEqualStencilFunc,
    stencilFail: KeepStencilOp,
    stencilZFail: KeepStencilOp,
    stencilZPass: KeepStencilOp,
  })
}
