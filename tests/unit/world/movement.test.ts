import { describe, expect, it } from 'vitest'
import { CAT_GRAVITY, HOP, SPEED, needsRespawn, shouldHop, velocityFor, walkToStatus, type WalkTo } from '@/world/logic/movement'

describe('velocityFor', () => {
  it('walk speed up-screen', () => {
    const v = velocityFor({ dir: [0, -1], run: false }, [0, 0], 0)
    expect(Math.hypot(...v)).toBeCloseTo(SPEED.walk)
  })
  it('run speed', () => {
    expect(Math.hypot(...velocityFor({ dir: [0, -1], run: true }, [0, 0], Math.PI / 4))).toBeCloseTo(SPEED.run)
  })
  it('walkTo within 0.25 stops', () => {
    expect(velocityFor({ walkTo: [0, 0.2] }, [0, 0], 0)).toEqual([0, 0])
  })
  it('walkTo steers toward target', () => {
    const v = velocityFor({ walkTo: [10, 0] }, [0, 0], 0)
    expect(v[0]).toBeCloseTo(SPEED.walk)
    expect(v[1]).toBeCloseTo(0)
  })
  it('null intent is still', () => {
    expect(velocityFor(null, [0, 0], 0)).toEqual([0, 0])
  })
})

describe('shouldHop', () => {
  it('1-block step while moving', () => expect(shouldHop(1, 0, true)).toBe(true))
  it('2-block wall', () => expect(shouldHop(2, 0, true)).toBe(false))
  it('0.1 bump', () => expect(shouldHop(0.1, 0, true)).toBe(false))
  it('0.4 curb is left to autostep', () => expect(shouldHop(0.4, 0, true)).toBe(false))
  it('apex alone clears maxStep', () => expect(HOP.impulse ** 2 / (2 * Math.abs(CAT_GRAVITY))).toBeGreaterThanOrEqual(HOP.maxStep))
  it('not moving', () => expect(shouldHop(1, 0, false)).toBe(false))
  it('no ground ahead', () => expect(shouldHop(null, 0, true)).toBe(false))
  it('max step inclusive', () => expect(shouldHop(HOP.maxStep, 0, true)).toBe(true))
})

describe('walkToStatus', () => {
  const w = (): WalkTo => ({ target: [10, 0], startedAt: 0, lastProgressAt: 0, bestDist: 10 })
  it('walk-to target times out when blocked', () => {
    const s = w()
    expect(walkToStatus(s, [0, 0], 800)).toBe('blocked')
  })
  it('walking while progressing', () => {
    const s = w()
    expect(walkToStatus(s, [1, 0], 500)).toBe('walking')
    expect(walkToStatus(s, [2, 0], 1100)).toBe('walking')
  })
  it('arrived within 0.25', () => {
    expect(walkToStatus(w(), [9.8, 0], 10)).toBe('arrived')
  })
})

describe('needsRespawn', () => {
  it('respawn below kill plane', () => {
    expect(needsRespawn(-5.1)).toBe(true)
    expect(needsRespawn(0)).toBe(false)
  })
})
