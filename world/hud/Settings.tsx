'use client'

import { useGame } from '../store'
import { Panel } from './Panel'

const QUALITY = [
  { id: 'auto', label: 'Auto' },
  { id: 'low', label: 'Low' },
  { id: 'high', label: 'High' },
] as const

export function Settings({ isMobile }: { isMobile: boolean }) {
  const s = useGame((g) => g.settings)
  const set = useGame((g) => g.setSettings)
  const close = useGame((g) => g.closePanel)
  return (
    <Panel title="Settings" isMobile={isMobile} onClose={close}>
      <div className="settings">
        <label className="setting">
          <input type="checkbox" checked={s.sound} onChange={(e) => set({ sound: e.target.checked })} />
          <span>Sound</span>
        </label>
        <fieldset className="setting-group">
          <legend>Quality</legend>
          <div className="setting-radios">
            {QUALITY.map((q) => (
              <label key={q.id} className="setting">
                <input
                  type="radio"
                  name="quality"
                  checked={s.quality === q.id}
                  onChange={() => set({ quality: q.id })}
                />
                <span>{q.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="setting">
          <input type="checkbox" checked={s.reducedMotion} onChange={(e) => set({ reducedMotion: e.target.checked })} />
          <span>Reduced motion</span>
        </label>
        <label className="setting">
          <input type="checkbox" checked={s.showControls} onChange={(e) => set({ showControls: e.target.checked })} />
          <span>Show controls</span>
        </label>
      </div>
    </Panel>
  )
}
