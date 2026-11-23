import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useGame } from '@/world/store';

const reset = () =>
  useGame.setState({ intent: null, panel: null, visited: [], district: null, toast: null, travelTo: null, meowAt: 0 });

describe('game store', () => {
  beforeEach(reset);

  it('opening a panel clears the move intent', () => {
    useGame.getState().setIntent({ dir: [0, -1], run: false });
    useGame.getState().openPanel({ kind: 'settings' });
    expect(useGame.getState().intent).toBeNull();
    expect(useGame.getState().panel).toEqual({ kind: 'settings' });
    useGame.getState().closePanel();
    expect(useGame.getState().panel).toBeNull();
  });

  it('enterDistrict reports first visits and toasts', () => {
    useGame.setState({ visited: ['rooftop', 'plaza'] });
    const r = useGame.getState().enterDistrict('market');
    expect(r.firstVisit).toBe(true);
    expect(useGame.getState().visited).toContain('market');
    expect(useGame.getState().toast).toEqual({ title: 'New place found', body: 'Market Street, 3 of 5' });
    useGame.setState({ toast: { title: 'x', body: 'y' } });
    expect(useGame.getState().enterDistrict('market').firstVisit).toBe(false);
    expect(useGame.getState().toast).toEqual({ title: 'x', body: 'y' });
  });

  it('visiting every phase-2 district celebrates', () => {
    useGame.setState({ visited: ['rooftop', 'plaza', 'market', 'builds'] });
    useGame.getState().enterDistrict('tower');
    expect(useGame.getState().toast).toEqual({ title: "You've seen the whole town", body: 'Say hi?' });
  });

  it('requestTravel ignores unvisited and phase-3 districts', () => {
    useGame.getState().requestTravel('market');
    expect(useGame.getState().travelTo).toBeNull();
    useGame.setState({ visited: ['market', 'cafe'] });
    useGame.getState().requestTravel('cafe');
    expect(useGame.getState().travelTo).toBeNull();
    useGame.getState().requestTravel('market');
    expect(useGame.getState().travelTo).toBe('market');
  });

  it('meow stamps meowAt', () => {
    useGame.getState().meow();
    expect(useGame.getState().meowAt).toBeGreaterThan(0);
  });

  it('persists settings and survives a throwing localStorage', () => {
    useGame.getState().setSettings({ sound: false });
    expect(JSON.parse(localStorage.getItem('blocktown:settings')!).sound).toBe(false);
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });
    expect(() => useGame.getState().setSettings({ sound: true })).not.toThrow();
    expect(useGame.getState().settings.sound).toBe(true);
    spy.mockRestore();
  });
});
