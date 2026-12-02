'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

type Label = 'Copy email' | 'Copied' | 'Press Ctrl+C';

/**
 * Copies the address from the rendered link (found by id) at click time.
 * It deliberately takes no email prop, so the plain address never enters the RSC payload.
 */
export function CopyEmail({ sourceId }: { sourceId: string }) {
  // false on the server and during hydration, true afterwards, without a setState in an effect
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [label, setLabel] = useState<Label>('Copy email');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    return () => clearTimeout(timer.current);
  }, []);

  const flash = (next: Label, ms: number) => {
    setLabel(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setLabel('Copy email'), ms);
  };

  const onClick = async () => {
    const source = document.getElementById(sourceId);
    const text = source?.textContent ?? '';
    try {
      if (!text || !navigator.clipboard?.writeText) throw new Error('clipboard unavailable');
      await navigator.clipboard.writeText(text);
      flash('Copied', 1500);
    } catch {
      if (source) {
        const range = document.createRange();
        range.selectNodeContents(source);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      flash('Press Ctrl+C', 4000);
    }
  };

  return (
    <button type="button" className="btn" hidden={!mounted} onClick={onClick} data-umami-event="contact-copy-email">
      <span aria-live="polite">{label}</span>
    </button>
  );
}
