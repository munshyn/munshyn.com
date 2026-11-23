import { afterEach, describe, expect, it, vi } from 'vitest';
import { initialQuality } from '@/world/logic/quality';
import { track } from '@/world/analytics';

describe('initialQuality', () => {
  it('mobile with 4 GB is low', () => {
    expect(initialQuality({ deviceMemory: 4, hardwareConcurrency: 8, isMobile: true, reducedMotion: false })).toBe('low');
  });
  it('mobile with few cores is low', () => {
    expect(initialQuality({ hardwareConcurrency: 4, isMobile: true, reducedMotion: false })).toBe('low');
  });
  it('desktop is high', () => {
    expect(initialQuality({ deviceMemory: 8, hardwareConcurrency: 8, isMobile: false, reducedMotion: false })).toBe('high');
  });
  it('capable mobile is high', () => {
    expect(initialQuality({ deviceMemory: 8, hardwareConcurrency: 8, isMobile: true, reducedMotion: false })).toBe('high');
  });
});

describe('track', () => {
  afterEach(() => {
    delete (window as { umami?: unknown }).umami;
  });
  it('calls umami when present', () => {
    const fn = vi.fn();
    (window as { umami?: unknown }).umami = { track: fn };
    track('panel-open', { panel: 'intro' });
    expect(fn).toHaveBeenCalledWith('panel-open', { panel: 'intro' });
  });
  it('no-ops when absent', () => {
    expect(() => track('contact-email')).not.toThrow();
  });
});
