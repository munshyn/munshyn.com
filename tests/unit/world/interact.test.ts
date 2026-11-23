import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { fillSlots, interactPoint, nearestInteractable, type Placed } from '@/world/logic/slots';
import { pulledBack, surfaceTarget } from '@/world/logic/pick';

const at = (x: number, z: number): Placed => ({ kind: 'signpost', district: 'plaza', pos: [x, 0, z] });

describe('nearestInteractable', () => {
  it('returns the item within the radius', () => {
    const a = at(10, 10);
    expect(nearestInteractable([10.5, 10.5], [a])).toBe(a);
  });
  it('returns the nearer of two items', () => {
    const a = at(10, 10);
    const b = at(11, 10);
    expect(nearestInteractable([10.8, 10], [a, b])).toBe(b);
  });
  it('ties go to the lower index', () => {
    const a = at(9, 10);
    const b = at(11, 10);
    expect(nearestInteractable([10, 10], [a, b])).toBe(a);
  });
  it('returns null when nothing is in range', () => {
    expect(nearestInteractable([0, 0], [at(10, 10)])).toBeNull();
    expect(nearestInteractable([10, 11.7], [at(10, 10)])).toBeNull();
    expect(nearestInteractable([10, 11.7], [at(10, 10)], 2)).not.toBeNull();
  });
});

describe('interactPoint', () => {
  it('puts a shop prompt on the street in front of it, not inside the building', () => {
    const { placed } = fillSlots(content);
    const shop = placed.find((p) => p.kind === 'skill' && p.size === 'large')!;
    expect(interactPoint(shop)[2]).toBeGreaterThan(shop.pos[2] + 2);
  });
});

describe('pulledBack', () => {
  it('moves the hit point 0.6 toward the cat', () => {
    const [x, z] = pulledBack([10, 10], [10, 20], 0.6);
    expect(x).toBeCloseTo(10);
    expect(z).toBeCloseTo(10.6);
  });
  it('is a no-op when the cat is on the hit point', () => {
    expect(pulledBack([5, 5], [5, 5], 0.6)).toEqual([5, 5]);
  });
});

describe('surfaceTarget', () => {
  it('walks up to a tall wall, stopping short of it', () => {
    const [x, z] = surfaceTarget({ x: 10, y: 3, z: 10 }, 0, [10, 20]);
    expect(x).toBeCloseTo(10);
    expect(z).toBeCloseTo(10.6);
  });
  it('walks to the tapped point on ground within reach at another height (no projection onto the cat level)', () => {
    expect(surfaceTarget({ x: 12.5, y: 1, z: 8.25 }, 0, [10, 20])).toEqual([12.5, 8.25]);
    expect(surfaceTarget({ x: 12.5, y: -1, z: 8.25 }, 0, [10, 20])).toEqual([12.5, 8.25]);
  });
  it('the reach limit is one hop plus a hair above the cat', () => {
    expect(surfaceTarget({ x: 5, y: 1.05, z: 5 }, 0, [5, 15])).toEqual([5, 5]);
    expect(surfaceTarget({ x: 5, y: 1.06, z: 5 }, 0, [5, 15])[1]).toBeCloseTo(5.6);
  });
});
