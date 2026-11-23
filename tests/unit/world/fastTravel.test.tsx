import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { TOWN } from '@/world/logic/layout';
import { useGame } from '@/world/store';
import { FADE_MS, useFastTravel } from '@/world/useFastTravel';

function setup(reduced: boolean) {
  const teleport = vi.fn();
  const el = document.createElement('div');
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }));
  useGame.setState({ visited: ['rooftop', 'market'], travelTo: null, settings: { ...useGame.getState().settings, reducedMotion: reduced } });
  renderHook(() => useFastTravel({ current: teleport }, { current: el }));
  return { teleport, el };
}

describe('useFastTravel', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('fades out, teleports to the district spawn, fades in, then clears travelTo', () => {
    const { teleport, el } = setup(false);
    useGame.getState().requestTravel('market');
    expect(el.style.opacity).toBe('1');
    expect(teleport).not.toHaveBeenCalled();
    vi.advanceTimersByTime(FADE_MS);
    expect(teleport).toHaveBeenCalledWith(TOWN.spawn.market);
    expect(el.style.opacity).toBe('0');
    expect(useGame.getState().travelTo).toBe('market');
    vi.advanceTimersByTime(FADE_MS);
    expect(useGame.getState().travelTo).toBeNull();
  });

  it('a request made during the fade is remembered and runs when the first one finishes', () => {
    const { teleport } = setup(false);
    useGame.getState().requestTravel('market');
    vi.advanceTimersByTime(FADE_MS / 2);
    useGame.getState().requestTravel('rooftop'); // mid-fade
    vi.advanceTimersByTime(FADE_MS / 2);
    expect(teleport).toHaveBeenLastCalledWith(TOWN.spawn.market);
    vi.advanceTimersByTime(FADE_MS); // first finishes, second starts its fade
    expect(useGame.getState().travelTo).toBe('rooftop');
    vi.advanceTimersByTime(FADE_MS);
    expect(teleport).toHaveBeenLastCalledWith(TOWN.spawn.rooftop);
    vi.advanceTimersByTime(FADE_MS);
    expect(useGame.getState().travelTo).toBeNull();
  });

  it('is instant under reduced motion', () => {
    const { teleport, el } = setup(true);
    useGame.getState().requestTravel('market');
    expect(teleport).toHaveBeenCalledWith(TOWN.spawn.market);
    expect(el.style.opacity).not.toBe('1');
    expect(useGame.getState().travelTo).toBeNull();
  });
});
