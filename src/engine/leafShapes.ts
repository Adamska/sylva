export const SPRIG_ANGLE = 0.9;
export const sprigAspect = (share: number, aspect: number) => Math.min(1.1, 2 * share * (Math.sin(SPRIG_ANGLE) + 0.5 * aspect * Math.cos(SPRIG_ANGLE)) + 0.04);

export interface BladeProfile {
  aspect: number;
  cluster: number;
  splayDeg: number;
  droop: number;
  fold: number;
  rows: number;
  flutter: number;
  fanDeg?: number;
  outline: (t: number) => number;
}

export const whole = () => 1;

export const isCutOut = (profile: BladeProfile) => profile.outline === whole;
const shaped = (aspect: number, cluster: number, splayDeg: number, droop: number, fold: number, rows: number, flutter: number): BladeProfile => ({
  aspect,
  cluster,
  splayDeg,
  droop,
  fold,
  rows,
  flutter,
  outline: whole,
});

export const SHAPED_LEAVES = {
  lobed: shaped(0.58, 2, 56, 0.7, 0.14, 3, 0.85),
  heart: shaped(0.95, 2, 60, 0.8, 0.12, 3, 1),
  maple: shaped(1.05, 2, 60, 0.7, 0.1, 3, 1),
  fan: shaped(1.5, 3, 62, 0.5, 0.06, 2, 1),
  pinnate: shaped(0.52, 1, 50, 1, 0.1, 4, 0.8),
  frond: shaped(0.34, 1, 0, 1.1, 0.12, 6, 0.5),
  serrate: shaped(0.6, 2, 58, 0.7, 0.16, 3, 0.95),
  linear: { aspect: 0.04, cluster: 1, splayDeg: 0, droop: 1.5, fold: 0.3, rows: 6, flutter: 0.6, outline: (t: number) => (1 - t ** 3) ** 0.8 },
  oblong: { aspect: 0.4, cluster: 1, splayDeg: 26, droop: 0.9, fold: 0.2, rows: 6, flutter: 0.4, outline: (t: number) => Math.sin(Math.PI * (0.04 + 0.94 * t) ** 0.8) ** 0.42 },
  split: shaped(0.9, 1, 30, 0.8, 0.1, 4, 0.5),
  scale: shaped(0.55, 3, 52, 0.25, 0.04, 2, 0.4),
  holly: shaped(0.5, 2, 56, 0.4, 0.2, 3, 0.5),
  trifoliate: shaped(1, 2, 60, 0.4, 0.06, 2, 1),
  pad: shaped(1, 1, 0, 0, 0, 2, 0.2),
  palm: shaped(0.44, 1, 0, 1.3, -0.3, 9, 0.45),
  spray: shaped(0.44, 5, 34, 0.1, 0.08, 1, 0.22),
  tuft: shaped(1.05, 4, 30, 0.12, 0.12, 1, 0.3),
  cypress: shaped(0.72, 4, 38, 0.25, 0.08, 2, 0.3),
  fleshy: { aspect: 0.46, cluster: 1, splayDeg: 40, droop: -0.35, fold: 0.34, rows: 6, flutter: 0.05, outline: (t: number) => Math.sin(Math.PI * (0.1 + 0.88 * t) ** 1.25) ** 0.62 },
  fanpalm: shaped(1.5, 1, 0, 0.7, -0.12, 5, 0.4),
  paddle: { aspect: 0.66, cluster: 2, splayDeg: 0, droop: 0, fold: 0.2, rows: 9, flutter: 0.02, outline: (t: number) => Math.sin(Math.PI * (0.06 + 0.92 * t) ** 1.25) ** 0.5 },
} satisfies Record<string, BladeProfile>;
