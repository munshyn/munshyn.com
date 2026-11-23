export type Aabb = { min: [number, number, number]; max: [number, number, number] };

/** Segment vs AABB slab test, t in [0, 1]. */
function hits(a: [number, number, number], b: [number, number, number], box: Aabb): boolean {
  let t0 = 0;
  let t1 = 1;
  for (let i = 0; i < 3; i++) {
    const d = b[i] - a[i];
    if (Math.abs(d) < 1e-9) {
      if (a[i] < box.min[i] || a[i] > box.max[i]) return false;
      continue;
    }
    let ta = (box.min[i] - a[i]) / d;
    let tb = (box.max[i] - a[i]) / d;
    if (ta > tb) [ta, tb] = [tb, ta];
    t0 = Math.max(t0, ta);
    t1 = Math.min(t1, tb);
    if (t0 > t1) return false;
  }
  return true;
}

/** Names of the groups whose box the camera-to-target segment passes through. */
export function occludingGroups(
  camera: [number, number, number],
  target: [number, number, number],
  groups: Record<string, Aabb>,
): string[] {
  return Object.keys(groups).filter((k) => hits(camera, target, groups[k]));
}
