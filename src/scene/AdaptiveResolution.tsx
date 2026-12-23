'use client';

import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { useBotanyStore } from '@/store/useBotanyStore';

export const MAX_PIXEL_RATIO = 1.75;
const STEP = 0.25;
const WINDOW_SECONDS = 2.5;
const STALL_SECONDS = 1;
const SLOW_RATE = 48;
const SMOOTH_RATE = 57;
const SLOW_WINDOWS = 2;
const FIRST_RETRY_SECONDS = 10;
const LONGEST_RETRY_SECONDS = 320;
const STRUGGLE_WINDOWS = 3;

export function AdaptiveResolution({ onChange }: { onChange: (pixelRatio: number) => void }) {
  const meter = useRef({ frames: 0, elapsed: 0, ratio: MAX_PIXEL_RATIO, slow: 0, wait: 0, retry: FIRST_RETRY_SECONDS, raised: false });

  useFrame((_, delta) => {
    const state = meter.current;
    const store = useBotanyStore.getState();
    if (delta > STALL_SECONDS || store.catalogOpen) {
      state.frames = 0;
      state.elapsed = 0;
      return;
    }
    state.frames += 1;
    state.elapsed += delta;
    state.wait = Math.max(0, state.wait - delta);
    if (state.elapsed < WINDOW_SECONDS) return;

    const rate = state.frames / state.elapsed;
    const before = state.ratio;
    state.frames = 0;
    state.elapsed = 0;
    state.slow = rate < SLOW_RATE ? state.slow + 1 : 0;
    const floor = Math.min(1, window.devicePixelRatio);
    if (state.slow >= STRUGGLE_WINDOWS && state.ratio <= floor && store.quality === 'full') store.setQuality('lite');

    if (state.slow >= SLOW_WINDOWS && state.ratio > 1) {
      if (state.raised) state.retry = Math.min(LONGEST_RETRY_SECONDS, state.retry * 2);
      state.ratio = Math.max(1, state.ratio - STEP);
      state.wait = state.retry;
      state.slow = 0;
      state.raised = false;
    } else if (rate > SMOOTH_RATE && state.ratio < MAX_PIXEL_RATIO && state.wait === 0) {
      state.ratio = Math.min(MAX_PIXEL_RATIO, state.ratio + STEP);
      state.raised = true;
    } else if (rate >= SLOW_RATE) {
      state.raised = false;
    }
    if (state.ratio !== before) onChange(state.ratio);
  });

  return null;
}
