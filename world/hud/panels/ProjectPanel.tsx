'use client'

import type { Project } from '@/content/types'
import { isRealUrl } from '@/components/resume/format'
import { useGame } from '../../store'
import { Panel } from '../Panel'
import { useIsTouch } from '../useTouch'

export function ProjectPanel({ project }: { project: Project }) {
  const isMobile = useIsTouch()
  const close = useGame((s) => s.closePanel)
  const { live, repo } = project.links ?? {}
  return (
    <Panel title={project.title} eyebrow={`Builds Yard, ${project.year}`} isMobile={isMobile} onClose={close}>
      <p className="sign-text">{project.summary}</p>
      <ul className="tags" aria-label="Stack">
        {project.stack.map((t) => (
          <li key={t} className="tag">
            {t}
          </li>
        ))}
      </ul>
      <ul className="sign-list">
        {project.highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      {(isRealUrl(live) || isRealUrl(repo)) && (
        <div className="sign-links">
          {isRealUrl(live) && (
            <a className="btn" href={live} target="_blank" rel="noopener noreferrer">
              Live demo
            </a>
          )}
          {isRealUrl(repo) && (
            <a className="btn btn-stone" href={repo} target="_blank" rel="noopener noreferrer">
              Source code
            </a>
          )}
        </div>
      )}
    </Panel>
  )
}
