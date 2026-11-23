import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { fillSlots, interactPoint, nearestInteractable, type Placed } from '@/world/logic/slots';
import { pulledBack } from '@/world/logic/pick';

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
