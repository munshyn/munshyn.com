'use client'

import { content } from '@/content'
import { ContactLinks } from '@/components/contact/ContactLinks'
import { useGame } from '../../store'
import { Panel } from '../Panel'
import { useIsTouch } from '../useTouch'

export function ContactPanel() {
  const isMobile = useIsTouch()
  const close = useGame((s) => s.closePanel)
  return (
    <Panel title="Say hi" eyebrow="Signal Tower" isMobile={isMobile} onClose={close}>
      <p className="sign-text">Open to new work. The fastest way to reach me is email.</p>
      <ContactLinks contact={content.contact} variant="buttons" />
    </Panel>
  )
}
