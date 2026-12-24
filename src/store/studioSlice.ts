import type { StateCreator } from 'zustand';
import type { SpecimenStats } from '@/engine/meshBuilder';
import type { BotanyState } from './useBotanyStore';

export interface WindSettings {
  strength: number;
  speed: number;
  turbulence: number;
  headingDeg: number;
}

export interface ShadingSettings {
  translucency: number;
  barkRelief: number;
  flutter: number;
  bloom: number;
  haze: number;
  depthOfField: number;
}

export interface LifeSettings {
  age: number;
  season: number;
}

export const VESSELS = ['plinth', 'pot', 'tray', 'cloche'] as const;
export type Vessel = (typeof VESSELS)[number];
export const WEATHERS = ['clear', 'dew', 'rain', 'frost'] as const;
export type Weather = (typeof WEATHERS)[number];

export interface StageSettings {
  vessel: Vessel;
  weather: Weather;
  daylight: number;
}

export type Quality = 'full' | 'lite';

export interface Activity {
  label: string;
  progress: number | null;
}

export interface StudioSlice {
  wind: WindSettings;
  shading: ShadingSettings;
  life: LifeSettings;
  stage: StageSettings;
  cuts: readonly number[];
  quality: Quality;
  autoRotate: boolean;
  grove: boolean;
  presenting: boolean;
  growing: boolean;
  evolving: boolean;
  paletteOpen: boolean;
  catalogOpen: boolean;
  highlightRule: number | null;
  stats: SpecimenStats | null;
  winter: boolean | null;
  activity: Activity | null;
  toast: string | null;
  setWind: (patch: Partial<WindSettings>) => void;
  setShading: (patch: Partial<ShadingSettings>) => void;
  setLife: (patch: Partial<LifeSettings>) => void;
  setStage: (patch: Partial<StageSettings>) => void;
  prune: (x: number, y: number, z: number) => void;
  regrow: () => void;
  setQuality: (quality: Quality) => void;
  toggleAutoRotate: () => void;
  toggleGrove: () => void;
  setPresenting: (presenting: boolean) => void;
  setGrowing: (growing: boolean) => void;
  setEvolving: (evolving: boolean) => void;
  setPaletteOpen: (paletteOpen: boolean) => void;
  setCatalogOpen: (catalogOpen: boolean) => void;
  setHighlightRule: (rule: number | null) => void;
  reportStats: (stats: SpecimenStats) => void;
  setWinter: (winter: boolean) => void;
  setActivity: (activity: Activity | null) => void;
  announce: (message: string) => void;
}

const TOAST_MS = 2600;
let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const createStudioSlice: StateCreator<BotanyState, [], [], StudioSlice> = (set) => ({
  wind: { strength: 0.55, speed: 1, turbulence: 1, headingDeg: 35 },
  shading: { translucency: 1, barkRelief: 1, flutter: 1, bloom: 0.6, haze: 0.6, depthOfField: 0 },
  life: { age: 1, season: 0.27 },
  stage: { vessel: 'plinth', weather: 'clear', daylight: 0.5 },
  cuts: [],
  quality: 'full',
  autoRotate: true,
  grove: false,
  presenting: false,
  growing: false,
  evolving: false,
  paletteOpen: false,
  catalogOpen: false,
  highlightRule: null,
  stats: null,
  winter: null,
  activity: null,
  toast: null,

  setWind: (patch) => set((state) => ({ wind: { ...state.wind, ...patch } })),
  setShading: (patch) => set((state) => ({ shading: { ...state.shading, ...patch } })),
  setLife: (patch) => set((state) => ({ life: { ...state.life, ...patch } })),
  setStage: (patch) => set((state) => ({ stage: { ...state.stage, ...patch } })),
  prune: (x, y, z) => set((state) => ({ cuts: [...state.cuts, x, y, z] })),
  regrow: () => set((state) => (state.cuts.length ? { cuts: [] } : state)),
  setQuality: (quality) => set({ quality }),
  toggleAutoRotate: () => set((state) => ({ autoRotate: !state.autoRotate })),
  toggleGrove: () => set((state) => ({ grove: !state.grove })),
  setPresenting: (presenting) => set({ presenting, evolving: false, paletteOpen: false, catalogOpen: false }),
  setGrowing: (growing) => set({ growing }),
  setEvolving: (evolving) => set({ evolving }),
  setPaletteOpen: (paletteOpen) => set({ paletteOpen }),
  setCatalogOpen: (catalogOpen) => set({ catalogOpen }),
  setHighlightRule: (highlightRule) => set({ highlightRule }),
  reportStats: (stats) => set({ stats }),
  setWinter: (winter) => set({ winter }),
  setActivity: (activity) => set({ activity }),
  announce: (message) => {
    clearTimeout(toastTimer);
    set({ toast: message });
    toastTimer = setTimeout(() => set({ toast: null }), TOAST_MS);
  },
});
