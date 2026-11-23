'use client'

import { content } from '@/content'
import { useGame } from '../../store'
import { Panel } from '../Panel'
import { useIsTouch } from '../useTouch'

export function IntroPanel() {
  const isMobile = useIsTouch()
  const close = useGame((s) => s.closePanel)
  const p = content.profile
  return (
    <Panel title={p.name} eyebrow="Rooftop" isMobile={isMobile} onClose={close}>
      <p className="sign-role">{p.role}</p>
      <p className="sign-text">{p.pitch}</p>
      <p className="sign-meta">{p.location}</p>
    </Panel>
  )
}
