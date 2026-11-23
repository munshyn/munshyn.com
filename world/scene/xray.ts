import { GreaterDepth, MeshBasicMaterial } from 'three'

/**
 * Flat see-through-walls silhouette for the cat: drawn only where something nearer hides it
 * (GreaterDepth), never writes depth, and is pulled slightly toward the camera so it cannot
 * z-fight against the visible cat itself.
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
  })
}
