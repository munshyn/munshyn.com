'use client'

import { content } from '@/content'
import { hotbarDistricts } from '../../logic/districts'
import { useGame } from '../../store'
import { Panel } from '../Panel'
import { travel } from '../open'
import { useIsTouch } from '../useTouch'

export function SignpostPanel() {
  const isMobile = useIsTouch()
  const close = useGame((s) => s.closePanel)
  const visited = useGame((s) => s.visited)
  return (
    <Panel title="Town signpost" eyebrow="Plaza" isMobile={isMobile} onClose={close}>
      <ul className="sign-list sign-places">
        {hotbarDistricts(content).map((d) => {
          const ok = d.phase === 2 && visited.includes(d.id)
          return (
            <li key={d.id}>
              {ok ? (
                <button type="button" className="sign-go" onClick={() => travel(d.id)}>
                  {`${d.name}, go there`}
                </button>
              ) : (
                <>
                  <span>{d.name}</span>
                  <span className="sign-meta">{d.phase === 3 ? ' opens later' : ' not found yet'}</span>
                </>
              )}
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}
