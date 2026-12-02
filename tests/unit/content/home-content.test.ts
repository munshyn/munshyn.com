import { describe, expect, it } from 'vitest'
import { content } from '@/content'

describe('home content', () => {
  it('positions the owner as a Software Developer open to software and AI roles', () => {
    expect(content.profile.role).toBe('Software Developer')
    expect(content.profile.headline).toBe('I turn ideas into products.')
    expect(content.profile.pitch).toBe(
      'Three years shipping web apps, mobile apps and the backends behind them, and now building with AI.',
    )
    expect(content.profile.openTo).toBe('Open to software and AI developer roles')
    expect(content.profile.pitch + content.profile.intro).not.toMatch(/crypto payment systems/i)
  })
  it('has the four stories in order, and the card program claims code only', () => {
    expect(content.stories.map((s) => s.title)).toEqual([
      'A card program, end to end',
      'Jobs that retry instead of failing',
      'Dashboards that answer in under a second',
      'Buying crypto with a card, safely',
    ])
    expect(content.stories[0].did).toBe('Wrote the code for all three apps, and led 2–3 developers through the build.')
    expect(content.stories[3].did).toMatch(/Nuvei payment API/)
    for (const s of content.stories) expect(`${s.problem} ${s.did}`).not.toMatch(/devops|deploy|infrastructure/i)
  })
  it('swaps the Vue workshop for the Overwatch auto-editor', () => {
    expect(content.projects.map((p) => p.slug)).toEqual(['this-site', 'home-server', 'overwatch-editor'])
  })
  it('features exactly the twelve home-stack skills', () => {
    expect(content.skills.filter((s) => s.featured).map((s) => s.name)).toEqual([
      'React', 'React Native', 'Laravel', 'NestJS', 'TypeScript', 'Node.js',
      'Vue.js', 'Next.js', 'MySQL', 'PostgreSQL', 'Docker', 'Linux',
    ])
  })
  it('leaves TODOs only where the owner still has to write', () => {
    const todo = (s: string) => s.includes('TODO')
    expect(content.stories.map((s) => todo(s.result))).toEqual([true, true, true, true])
    expect(content.profile.howIWork.some(todo)).toBe(true)
    expect(todo(content.profile.photography ?? '')).toBe(true)
    expect(content.now.items.filter((i) => todo(i.value)).map((i) => i.label)).toEqual(['Building', 'Learning', 'Based in'])
    expect(todo(content.projects[2].summary)).toBe(true)
  })
})
