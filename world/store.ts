import { create } from 'zustand';
import { DISTRICTS, type DistrictId } from './logic/districts';
import type { MoveIntent } from './logic/input';
import type { Quality } from './logic/quality';
import type { Placed } from './logic/slots';

export type { Quality };
export type PanelId = { kind: Placed['kind']; key: string } | { kind: 'settings' } | null;
export type Settings = { sound: boolean; quality: 'auto' | Quality; reducedMotion: boolean; showControls: boolean };

export type GameState = {
  intent: MoveIntent;
  setIntent(i: MoveIntent): void;
  nearby: Placed | null;
  setNearby(p: Placed | null): void;
  panel: PanelId;
  openPanel(p: Exclude<PanelId, null>): void;
  closePanel(): void;
  district: DistrictId | null;
  visited: DistrictId[];
  enterDistrict(d: DistrictId): { firstVisit: boolean };
  toast: { title: string; body: string; action?: 'contact' } | null;
  dismissToast(): void;
  /** Phase-3 areas already announced as "opens later" (once each). */
  laterSeen: DistrictId[];
  notice: string | null;
  setNotice(t: string | null): void;
  travelTo: DistrictId | null;
  requestTravel(d: DistrictId): void;
  meowAt: number;
  meow(): void;
  settings: Settings;
  setSettings(patch: Partial<Settings>): void;
  quality: Quality;
  setQuality(q: Quality): void;
  catPos: [number, number, number];
  setCatPos(p: [number, number, number]): void;
};

const SETTINGS_KEY = 'blocktown:settings';
const DEFAULT_SETTINGS: Settings = { sound: true, quality: 'auto', reducedMotion: false, showControls: true };
const PHASE2 = DISTRICTS.filter((d) => d.phase === 2);

function loadSettings(): Settings {
  try {
    const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const j = JSON.parse(raw) as Record<string, unknown>;
      const d = DEFAULT_SETTINGS;
      return {
        sound: typeof j.sound === 'boolean' ? j.sound : d.sound,
        quality: j.quality === 'auto' || j.quality === 'low' || j.quality === 'high' ? j.quality : d.quality,
        reducedMotion: typeof j.reducedMotion === 'boolean' ? j.reducedMotion : d.reducedMotion,
        showControls: typeof j.showControls === 'boolean' ? j.showControls : d.showControls,
      };
    }
  } catch {
    /* unavailable or corrupt: use defaults */
  }
  return DEFAULT_SETTINGS;
}

function saveSettings(s: Settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* private mode or quota: keep in memory only */
  }
}

export const useGame = create<GameState>()((set, get) => ({
  intent: null,
  setIntent: (intent) => set({ intent }),
  nearby: null,
  setNearby: (nearby) => set({ nearby }),
  panel: null,
  openPanel: (panel) => set({ panel, intent: null }),
  closePanel: () => set({ panel: null }),
  district: null,
  visited: [],
  enterDistrict: (d) => {
    const s = get();
    const info = DISTRICTS.find((x) => x.id === d);
    if (info?.phase !== 2) {
      // phase-3 areas are not places yet: no district change, no discovery, no count; say so once
      if (info && !s.laterSeen.includes(d)) {
        set({ laterSeen: [...s.laterSeen, d], toast: { title: `${info.name} opens later`, body: 'Not built yet' } });
      }
      return { firstVisit: false };
    }
    if (s.district !== d) set({ district: d });
    if (s.visited.includes(d)) return { firstVisit: false };
    const visited = [...s.visited, d];
    const total = PHASE2.length;
    const seen = PHASE2.filter((p) => visited.includes(p.id)).length;
    const name = DISTRICTS.find((x) => x.id === d)?.name ?? d;
    set({
      visited,
      toast:
        seen >= total
          ? { title: "You've seen the whole town", body: 'Say hi?', action: 'contact' }
          : { title: 'New place found', body: `${name}, ${seen} of ${total}` },
    });
    return { firstVisit: true };
  },
  toast: null,
  dismissToast: () => set({ toast: null }),
  laterSeen: [],
  notice: null,
  setNotice: (notice) => set({ notice }),
  travelTo: null,
  requestTravel: (d) => {
    const phase = DISTRICTS.find((x) => x.id === d)?.phase;
    if (phase === 2 && get().visited.includes(d)) set({ travelTo: d });
  },
  meowAt: 0,
  meow: () => set({ meowAt: performance.now() + 1 }),
  settings: loadSettings(),
  setSettings: (patch) => {
    const settings = { ...get().settings, ...patch };
    set({ settings });
    saveSettings(settings);
  },
  quality: 'high',
  setQuality: (quality) => set({ quality }),
  catPos: [0, 0, 0],
  setCatPos: (catPos) => {
    const c = get().catPos
    if (c[0] !== catPos[0] || c[1] !== catPos[1] || c[2] !== catPos[2]) set({ catPos })
  },
}));
