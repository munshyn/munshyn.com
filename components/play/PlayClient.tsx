'use client'
/* eslint-disable @next/next/no-html-link-for-pages -- plain anchors on purpose, the repo ships no client-side Link */

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { GameBoundary } from './GameBoundary'

export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    const gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as WebGLRenderingContext | null
    if (!gl) return false
    // release the probe so it does not count against the browser's context limit
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

function Loader() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="bevel flex w-72 max-w-[85vw] flex-col gap-4 p-6 text-center" role="status">
        <p className="font-display text-3xl text-cream">Building the town…</p>
        <div className="h-4 w-full overflow-hidden bg-plum-lo" aria-hidden="true">
          <div className="h-full w-1/3 animate-pulse bg-lantern motion-reduce:animate-none" />
        </div>
      </div>
    </div>
  )
}

const Game = dynamic(() => import('@/world/Game'), { ssr: false, loading: Loader })

type Support = 'checking' | 'yes' | 'no'

export function PlayClient() {
  const [support, setSupport] = useState<Support>('checking')
  const [ready, setReady] = useState(false)
  const fail = () => setSupport('no')

  useEffect(() => {
    // Feature detection needs the browser, so it can only run after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupport(hasWebGL() ? 'yes' : 'no')
  }, [])

  const state = support === 'no' ? 'no-webgl' : ready ? 'ready' : 'loading'

  return (
    <div
      id="game-root"
      role="region"
      aria-label="3D town"
      data-state={state}
      tabIndex={-1}
      className="fixed inset-0 overflow-hidden bg-ink outline-none"
    >
      <h1 className="sr-only">Block Town, Husny Musharraf&apos;s portfolio</h1>
      <p className="sr-only">
        <a href="/#work" className="focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:bg-ink focus:p-2 focus:text-lantern">
          The home page has the same content
        </a>
      </p>
      {support === 'checking' && <Loader />}
      {support === 'yes' && (
        <GameBoundary onError={fail}>
          <Game onReady={() => setReady(true)} onFail={fail} />
        </GameBoundary>
      )}
      {support === 'no' && (
        <div className="absolute inset-0 grid place-items-center p-4">
          <div className="bevel flex max-w-md flex-col items-center gap-5 p-8 text-center">
            <p className="font-display text-3xl text-cream">Your browser can&apos;t show the 3D town.</p>
            <p className="text-dim">The home page has everything the town does, as plain text.</p>
            <a className="btn" href="/#work">
              My work
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
