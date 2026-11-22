import { describe, expect, it } from 'vitest'
import { nextCatState, pose, type CatState } from '@/world/logic/catAnim'

const ev = (o: Partial<Parameters<typeof nextCatState>[1]> = {}) => ({ speed: 0, grounded: true, idleFor: 0, meow: false, ...o })

describe('nextCatState', () => {
  it('idle -> walk', () => expect(nextCatState('idle', ev({ speed: 3 }))).toBe('walk'))
  it('fast -> run', () => expect(nextCatState('walk', ev({ speed: 5.4 }))).toBe('run'))
  it('sit after 10s', () => expect(nextCatState('idle', ev({ idleFor: 10 }))).toBe('sit'))
  it('sleep after 30s', () => expect(nextCatState('sit', ev({ idleFor: 30 }))).toBe('sleep'))
  it('airborne -> hop', () => expect(nextCatState('walk', ev({ grounded: false, speed: 3 }))).toBe('hop'))
  it('meow then back to idle', () => {
    const m = nextCatState('idle', ev({ meow: true }))
    expect(m).toBe('meow')
    expect(nextCatState(m, ev())).toBe('idle')
  })
  it('moving wakes a sleeping cat', () => expect(nextCatState('sleep', ev({ speed: 3 }))).toBe('walk'))
})

describe('pose', () => {
  const states: CatState[] = ['idle', 'walk', 'run', 'hop', 'sit', 'sleep', 'meow']
  it('is deterministic and bounded', () => {
    for (const s of states)
      for (let t = 0; t < 5; t += 0.13) {
        const p = pose(s, t)
        expect(pose(s, t)).toEqual(p)
        for (const v of [p.body, p.head, p.tail, ...p.legs]) expect(Math.abs(v)).toBeLessThanOrEqual(0.6)
      }
  })
})
