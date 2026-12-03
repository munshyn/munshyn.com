import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { content } from '@/content'
import { yardStill } from '@/lib/voxel/models/yard'
import { renderIsoSvg } from '@/lib/voxel/iso-svg'
import { OG_ALT } from '@/lib/seo'

export const alt = OG_ALT
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image() {
  const font = await readFile(join(process.cwd(), 'assets/fonts/Jersey15-Regular.ttf'))
  const svg = renderIsoSvg(yardStill(content.cats[0]?.coat))
  const vb = svg.match(/viewBox="([\d.\-\s]+)"/)?.[1].split(/\s+/).map(Number)
  const ratio = vb && vb[2] && vb[3] ? vb[2] / vb[3] : 3
  const maxW = 1120
  const maxH = 320
  const artH = Math.round(Math.min(maxH, maxW / ratio))
  const artW = Math.round(artH * ratio)
  const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '48px 40px 32px',
          background: 'linear-gradient(180deg, #163A48 0%, #2C6A70 72%, #F2A98A 100%)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div
            style={{
              fontFamily: 'Jersey 15',
              fontSize: 150,
              lineHeight: 1,
              color: '#F3E9D2',
              textShadow: '6px 6px 0 #0B1E26',
            }}
          >
            {content.profile.name}
          </div>
          <div style={{ fontFamily: 'Jersey 15', fontSize: 48, color: '#0B1E26', marginTop: 8 }}>
            {content.profile.role}
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={artW} height={artH} alt="" />
      </div>
    ),
    { ...size, fonts: [{ name: 'Jersey 15', data: font, style: 'normal', weight: 400 }] },
  )
}
