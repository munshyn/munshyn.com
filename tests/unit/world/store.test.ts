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
    expect(useGame.getState().toast).toEqual({ title: "You've seen the whole town", body: 'Say hi?', action: 'contact' });
  });

  it('phase-3 areas are not places: no district change, no discovery, no all-found re-toast', () => {
    useGame.setState({ visited: ['rooftop', 'plaza', 'market', 'builds', 'tower'], district: 'tower', toast: null, laterSeen: [] });
    for (const id of ['exchange', 'cafe', 'darkroom', 'lab'] as const) {
      expect(useGame.getState().enterDistrict(id).firstVisit).toBe(false);
      expect(useGame.getState().district).toBe('tower');
      expect(useGame.getState().visited).toEqual(['rooftop', 'plaza', 'market', 'builds', 'tower']);
    }
    expect(useGame.getState().toast?.title).not.toBe("You've seen the whole town");
  });

  it('each phase-3 area says "opens later" once', () => {
    useGame.setState({ visited: ['rooftop'], district: 'rooftop', toast: null, laterSeen: [] });
    useGame.getState().enterDistrict('cafe');
    expect(useGame.getState().toast).toEqual({ title: 'Cat Café opens later', body: 'Not built yet' });
    useGame.setState({ toast: null });
    useGame.getState().enterDistrict('cafe');
    expect(useGame.getState().toast).toBeNull();
    useGame.getState().enterDistrict('lab');
    expect(useGame.getState().toast?.title).toBe('The Lab opens later');
    expect(useGame.getState().visited).toEqual(['rooftop']);
  });

  it('setCatPos skips an unchanged tuple (same array identity kept)', () => {
    const a: [number, number, number] = [1, 0, 2];
    useGame.getState().setCatPos(a);
    const stored = useGame.getState().catPos;
    const calls = vi.fn();
    const unsub = useGame.subscribe(calls);
    useGame.getState().setCatPos([1, 0, 2]);
    expect(calls).not.toHaveBeenCalled();
    expect(useGame.getState().catPos).toBe(stored);
    useGame.getState().setCatPos([1, 0.1, 2]);
    expect(calls).toHaveBeenCalledTimes(1);
    unsub();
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
