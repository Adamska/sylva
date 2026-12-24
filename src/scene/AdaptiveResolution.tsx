'use client';

import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { useBotanyStore } from '@/store/useBotanyStore';
import { studio, type DisplayedSpecimen } from './studioBridge';

export const MAX_PIXEL_RATIO = 1.5;
const GRAIN = 0.125;
const WINDOW_SECONDS = 1;
const STALL_SECONDS = 0.25;
const SETTLE_SECONDS = 2;
const RESIZE_SECONDS = 0.5;
const TARGET_RATE = 60;
const FALL = 0.75;
const SLOW_RATE = 55;
const SMOOTH_RATE = 58.5;
const STRUGGLE_RATE = 45;
const SLOW_WINDOWS = 2;
const SMOOTH_WINDOWS = 5;
const STRUGGLE_WINDOWS = 6;
const RETRY_SECONDS = 90;

interface Meter {
  frames: number;
  elapsed: number;
  ratio: number;
  ceiling: number;
  settle: number;
  slow: number;
  smooth: number;
  struggle: number;
  retry: number;
  trial: boolean;
  specimen: DisplayedSpecimen | null;
}

const snap = (ratio: number) => Math.floor(ratio / GRAIN + 1e-3) * GRAIN;

export function AdaptiveResolution({ onChange }: { onChange: (pixelRatio: number) => void }) {
  const meter = useRef<Meter>({ frames: 0, elapsed: 0, ratio: MAX_PIXEL_RATIO, ceiling: MAX_PIXEL_RATIO, settle: 0, slow: 0, smooth: 0, struggle: 0, retry: RETRY_SECONDS, trial: false, specimen: null });

  useFrame((_, delta) => {
    const state = meter.current;
    const store = useBotanyStore.getState();
    if (studio.specimen !== state.specimen) Object.assign(state, { specimen: studio.specimen, settle: SETTLE_SECONDS, ceiling: MAX_PIXEL_RATIO, retry: RETRY_SECONDS, frames: 0, elapsed: 0, slow: 0, smooth: 0, struggle: 0, trial: false });
    state.settle = Math.max(0, state.settle - delta);
    if (delta > STALL_SECONDS || store.catalogOpen || state.settle > 0) {
      state.frames = 0;
      state.elapsed = 0;
      return;
    }
    state.frames += 1;
    state.elapsed += delta;
    if (state.elapsed < WINDOW_SECONDS) return;

    const rate = state.frames / state.elapsed;
    state.frames = 0;
    state.elapsed = 0;
    state.slow = rate < SLOW_RATE ? state.slow + 1 : 0;
    state.smooth = rate > SMOOTH_RATE ? state.smooth + 1 : 0;
    const top = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio);
    const floor = Math.min(1, top);
    const current = Math.min(state.ratio, top);
    state.struggle = rate < STRUGGLE_RATE && current <= floor ? state.struggle + 1 : 0;
    if (state.struggle >= STRUGGLE_WINDOWS && store.quality === 'full') store.setQuality('lite');

    let next = current;
    if (state.slow >= (state.trial || rate < STRUGGLE_RATE ? 1 : SLOW_WINDOWS) && current > floor) {
      next = Math.max(floor, Math.min(current - GRAIN, snap(current * (rate / TARGET_RATE) ** FALL)));
      state.ceiling = next;
      if (state.trial) state.retry *= 3;
      state.trial = false;
    } else if (state.smooth >= SMOOTH_WINDOWS && current < top) {
      state.trial = false;
      if (state.smooth * WINDOW_SECONDS >= state.retry) state.ceiling = top;
      if (current < state.ceiling) {
        next = Math.min(state.ceiling, current + GRAIN);
        state.trial = true;
      }
    }
    if (next === state.ratio) return;
    state.ratio = next;
    if (next === current) return;
    state.slow = state.smooth = 0;
    state.settle = RESIZE_SECONDS;
    onChange(next);
  });

  return null;
}
