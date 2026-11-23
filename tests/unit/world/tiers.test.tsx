import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createDeclineGate, monitorArmed, nearestLanterns, qualityConfig, resolveQuality } from '@/world/logic/quality';
import { devHooksEnabled, parseDevParams } from '@/world/logic/dev';
import { GameBoundary } from '@/components/play/GameBoundary';
import { hasWebGL } from '@/components/play/PlayClient';

describe('resolveQuality', () => {
  it('auto follows the detected tier, explicit settings win', () => {
    expect(resolveQuality('auto', 'low')).toBe('low');
    expect(resolveQuality('auto', 'high')).toBe('high');
    expect(resolveQuality('high', 'low')).toBe('high');
    expect(resolveQuality('low', 'high')).toBe('low');
  });
});

describe('qualityConfig', () => {
  it('low: dpr <= 1.5, no shadows, no bloom, no point lights', () => {
    const c = qualityConfig('low', false);
    expect(c.dpr[1]).toBeLessThanOrEqual(1.5);
    expect(c).toMatchObject({ shadows: false, bloom: false, pointLights: 0 });
  });
  it('high on touch: bloom and lanterns but no shadow map', () => {
    expect(qualityConfig('high', true)).toMatchObject({ shadows: false, shadowMap: 0, bloom: true });
  });
  it('high on desktop: one 2048 shadow, bloom, lanterns', () => {
    expect(qualityConfig('high', false)).toMatchObject({ shadows: true, shadowMap: 2048, bloom: true });
    expect(qualityConfig('high', false).pointLights).toBeGreaterThan(0);
  });
});

describe('performance monitor gating', () => {
  it('arms only once the cat exists and 60 frames have rendered', () => {
    expect(monitorArmed(false, 500)).toBe(false);
    expect(monitorArmed(true, 59)).toBe(false);
    expect(monitorArmed(true, 60)).toBe(true);
  });
  it('needs two declines in a row; an incline resets the streak', () => {
    const g = createDeclineGate(2);
    expect(g.decline()).toBe(false);
    g.incline();
    expect(g.decline()).toBe(false);
    expect(g.decline()).toBe(true);
  });
});

describe('nearestLanterns', () => {
  const L: [number, number, number][] = [
    [0, 0, 0],
    [10, 0, 0],
    [3, 0, 0],
    [20, 0, 0],
  ];
  it('returns the n nearest to the cat, nearest first', () => {
    expect(nearestLanterns(L, [2, 0, 0], 2)).toEqual([
      [3, 0, 0],
      [0, 0, 0],
    ]);
  });
  it('returns fewer when there are fewer lanterns', () => {
    expect(nearestLanterns(L, [0, 0, 0], 9)).toHaveLength(4);
  });
});

describe('dev hooks', () => {
  it('are off in production without the E2E flag', () => {
    expect(devHooksEnabled('production', undefined)).toBe(false);
    expect(devHooksEnabled('production', '1')).toBe(true);
    expect(devHooksEnabled('development', undefined)).toBe(true);
  });
  it('parse nothing when disabled', () => {
    expect(parseDevParams('?spawn=market&fps=10', false)).toEqual({});
  });
  it('parse a district id spawn', () => {
    expect(parseDevParams('?spawn=market', true).spawn).toEqual([28.5, 0, 32]);
    expect(parseDevParams('?spawn=nope', true).spawn).toBeUndefined();
    expect(parseDevParams('?spawn=__proto__', true).spawn).toBeUndefined();
  });
  it('parse and clamp x,z spawn', () => {
    expect(parseDevParams('?spawn=22,35', true).spawn).toEqual([22, 0, 35]);
    expect(parseDevParams('?spawn=-5,9999', true).spawn?.[0]).toBe(0.5);
    expect(parseDevParams('?spawn=NaN,3', true).spawn).toBeUndefined();
  });
  it('parse a quality pin', () => {
    expect(parseDevParams('?quality=low', true).quality).toBe('low');
    expect(parseDevParams('?quality=high', true).quality).toBe('high');
    expect(parseDevParams('?quality=ultra', true).quality).toBeUndefined();
    expect(parseDevParams('?quality=low', false).quality).toBeUndefined();
  });
  it('parse and clamp fps', () => {
    expect(parseDevParams('?fps=10', true).fps).toBe(10);
    expect(parseDevParams('?fps=0', true).fps).toBe(1);
    expect(parseDevParams('?fps=9999', true).fps).toBe(240);
    expect(parseDevParams('?fps=abc', true).fps).toBeUndefined();
  });
});

describe('GameBoundary', () => {
  it('reports a render failure once and renders nothing', () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onError = vi.fn();
    function Boom(): never {
      throw new Error('context creation failed');
    }
    const { container } = render(
      <GameBoundary onError={onError}>
        <Boom />
      </GameBoundary>,
    );
    expect(onError).toHaveBeenCalledTimes(1);
    expect(container).toBeEmptyDOMElement();
    err.mockRestore();
  });
  it('renders children when nothing fails', () => {
    render(
      <GameBoundary onError={() => {}}>
        <p>fine</p>
      </GameBoundary>,
    );
    expect(screen.getByText('fine')).toBeInTheDocument();
  });
});

describe('hasWebGL probe', () => {
  it('releases the probe context', () => {
    const lose = vi.fn();
    const gl = { getExtension: (n: string) => (n === 'WEBGL_lose_context' ? { loseContext: lose } : null) };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(gl as never);
    expect(hasWebGL()).toBe(true);
    expect(lose).toHaveBeenCalledTimes(1);
  });
});
