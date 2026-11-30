import { PETAL_ORGAN, STAMEN_ORGAN } from './foliageWriter';

export type Outline = (t: number) => number;

export interface PetalWhorl {
  count: number;
  splayDeg: number;
  curlDeg: number;
  length: number;
  aspect: number;
  fold: number;
  rows: number;
  inset: number;
  turnDeg: number | null;
  tone: number;
  outline: Outline;
}

export interface FlowerProfile {
  whorls: readonly PetalWhorl[];
  core: number;
  dome: number;
  tiltDeg: number;
  lift: number;
  flutter: number;
  scatter: number;
  clearance: number;
}

export const rounded: Outline = (t) => Math.sin(Math.PI * t ** 0.72) ** 0.6;
export const strap: Outline = (t) => Math.min(1, t * 5) ** 0.5 * (1 - t ** 5) ** 0.5;
export const pointed: Outline = (t) => Math.sin(Math.PI * t ** 0.55) ** 0.8 * (1 - 0.3 * t);
export const broad: Outline = (t) => Math.sin(Math.PI * (0.08 + 0.86 * t) ** 0.8) ** 0.5;
export const tongue: Outline = (t) => Math.min(1, t * 4) ** 0.5 * (1 - 0.55 * t ** 3);
const anther: Outline = (t) => (t > 0.8 ? 2.6 : 1);

export function whorl(count: number, splayDeg: number, curlDeg: number, length: number, aspect: number, outline: Outline, extra: Partial<PetalWhorl> = {}): PetalWhorl {
  return { count, splayDeg, curlDeg, length, aspect, outline, fold: 0.2, rows: 3, inset: 0, turnDeg: null, tone: PETAL_ORGAN, ...extra };
}

export const stamens = (count: number, splayDeg: number, length: number) => whorl(count, splayDeg, 14, length, 0.045, anther, { fold: 0, rows: 2, tone: STAMEN_ORGAN });
