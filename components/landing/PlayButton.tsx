'use client';

import { useEffect, useState } from 'react';

type State = 'loading' | 'ready' | 'idle';

// The one client island on `/`. It renders a plain link first (so it works without JavaScript),
// then, once the browser is idle, warms the 3D chunk so /play opens fast.
// The bar inside the button is indeterminate while that happens and full when the chunk is cached.
export function PlayButton() {
  const [state, setState] = useState<State>('loading');

  useEffect(() => {
    let cancelled = false;
    const warm = () => {
      import('@/world/Game')
        .then(() => !cancelled && setState('ready'))
        // a failed prefetch is harmless: the link still works and /play loads the chunk itself
        .catch(() => !cancelled && setState('idle'));
    };
    // Parsing the game chunk blocks the main thread for a few hundred ms on a slow phone, so wait
    // for the first interaction (or a quiet 8s) before asking for it, then run it when idle.
    let cancelIdle: () => void = () => {};
    const whenIdle = () => {
      cleanup();
      if (typeof window.requestIdleCallback === 'function') {
        const id = window.requestIdleCallback(warm, { timeout: 2000 });
        cancelIdle = () => window.cancelIdleCallback(id);
      } else {
        const id = window.setTimeout(warm, 500);
        cancelIdle = () => window.clearTimeout(id);
      }
    };
    const events = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'] as const;
    const cleanup = () => {
      events.forEach((e) => window.removeEventListener(e, whenIdle));
      window.clearTimeout(fallback);
    };
    events.forEach((e) => window.addEventListener(e, whenIdle, { passive: true, once: true }));
    const fallback = window.setTimeout(whenIdle, 8000);
    return () => {
      cancelled = true;
      cleanup();
      cancelIdle();
    };
  }, []);

  return (
    <a href="/play" className="btn" data-umami-event="play-start">
      Play as my cat
      {state !== 'idle' && (
        <span className="loadbar" data-loadbar data-state={state} aria-hidden="true">
          <b />
        </span>
      )}
    </a>
  );
}
