'use client'

import type { Skill } from '@/content/types'
import { useGame } from '../../store'
import { Panel } from '../Panel'
import { useIsTouch } from '../useTouch'

const GROUP: Record<Skill['group'], string> = {
  frontend: 'frontend',
  mobile: 'mobile',
  backend: 'backend',
  data: 'data',
  tools: 'tools',
  ai: 'AI',
}

export function SkillPanel({ skill }: { skill: Skill }) {
  const isMobile = useIsTouch()
  const close = useGame((s) => s.closePanel)
  const years = skill.years
  return (
    <Panel title={skill.name} eyebrow={`Market Street, ${GROUP[skill.group]} shop`} isMobile={isMobile} onClose={close}>
      <div className="stackrow">
        <div className="item-slot" data-core={skill.core ? 'true' : 'false'}>
          <span className="item-block" aria-hidden="true" style={{ background: skill.color }} />
          {years !== undefined && (
            <span className="item-count" aria-hidden="true">
              {years}
            </span>
          )}
        </div>
        {years !== undefined ? (
          <p data-testid="skill-years">{`${years} ${years === 1 ? 'year' : 'years'} in my stack. The number on each item is years of use.`}</p>
        ) : (
          <p>Part of my toolkit.</p>
        )}
      </div>
      {skill.blurb && <p className="sign-text">{skill.blurb}</p>}
    </Panel>
  )
}
