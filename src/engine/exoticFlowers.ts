import { INNER_ORGAN, PETAL_ORGAN } from './foliageWriter';
import { broad, pointed, rounded, stamens, tongue, whorl, type FlowerProfile, type Outline } from './petalKit';

const thread: Outline = (t) => 1 - 0.55 * t;
const filaments = (count: number, splayDeg: number, length: number, tone = PETAL_ORGAN) => whorl(count, splayDeg, 0, length, 0.07, thread, { fold: 0, rows: 1, tone });
const flower = (profile: Partial<FlowerProfile> & Pick<FlowerProfile, 'whorls'>): FlowerProfile => ({
  core: 0,
  dome: 1,
  tiltDeg: 0,
  lift: 0.2,
  flutter: 0.3,
  scatter: 0.06,
  clearance: 0.5,
  ...profile,
});

export const EXOTIC_FLOWERS = {
  iris: flower({
    whorls: [
      whorl(3, 74, 88, 1, 0.5, broad, { fold: 0.3, rows: 5, columns: 5, turnDeg: 0, wavy: true }),
      whorl(3, 16, -34, 0.86, 0.46, broad, { fold: 0.3, rows: 4, turnDeg: 60 }),
      whorl(3, 66, 60, 0.42, 0.16, tongue, { rows: 2, turnDeg: 0, tone: INNER_ORGAN }),
    ],
  }),
  hibiscus: flower({
    whorls: [whorl(5, 72, 16, 1, 0.92, broad, { fold: 0.2, rows: 4, columns: 5, wavy: true }), filaments(7, 150, 0.12, INNER_ORGAN)],
    core: 0.045,
    dome: 11,
    lift: 0.3,
    flutter: 0.5,
    clearance: 0.6,
  }),
  lotus: flower({
    whorls: [
      whorl(9, 78, -18, 1, 0.4, pointed, { fold: 0.3 }),
      whorl(8, 58, -28, 0.94, 0.4, pointed, { fold: 0.3 }),
      whorl(7, 38, -34, 0.82, 0.4, pointed, { fold: 0.3 }),
      whorl(5, 20, -26, 0.66, 0.38, pointed, { fold: 0.3 }),
      stamens(12, 30, 0.3),
    ],
    core: 0.17,
    dome: 0.9,
    lift: 0.6,
    flutter: 0.15,
    clearance: 0.7,
  }),
  thistle: flower({
    whorls: [filaments(9, 8, 1), filaments(14, 20, 0.96), filaments(16, 34, 0.9), whorl(10, 70, 30, 0.34, 0.2, pointed, { rows: 2, tone: INNER_ORGAN })],
    core: 0.24,
    dome: 1.15,
    lift: 0.5,
    flutter: 0.15,
  }),
  bird: flower({
    whorls: [
      whorl(3, 26, -10, 1, 0.2, pointed, { fold: 0.4, rows: 4, turnDeg: 0 }),
      whorl(2, 44, 14, 0.8, 0.16, pointed, { fold: 0.4, turnDeg: 60 }),
      whorl(1, 62, 8, 0.86, 0.14, pointed, { fold: 0.5, turnDeg: 180, tone: INNER_ORGAN }),
    ],
    tiltDeg: 50,
    lift: 0.3,
    flutter: 0.1,
  }),
  protea: flower({
    whorls: [
      whorl(14, 44, -24, 1, 0.2, pointed, { fold: 0.3 }),
      whorl(12, 32, -20, 0.96, 0.2, pointed, { fold: 0.3 }),
      whorl(10, 20, -12, 0.9, 0.2, pointed, { fold: 0.3 }),
      filaments(18, 9, 0.8, INNER_ORGAN),
    ],
    core: 0.24,
    dome: 1.4,
    lift: 0.5,
    flutter: 0.1,
    clearance: 0.6,
  }),
  passion: flower({
    whorls: [whorl(10, 84, 6, 1, 0.3, rounded, { fold: 0.1 }), filaments(34, 80, 0.62, INNER_ORGAN), filaments(22, 62, 0.34, INNER_ORGAN), stamens(5, 46, 0.36)],
    core: 0.09,
    dome: 1.6,
    flutter: 0.3,
  }),
  puff: flower({
    whorls: [filaments(6, 18, 1), filaments(10, 48, 1), filaments(13, 78, 1), filaments(13, 108, 1), filaments(10, 138, 1), filaments(5, 165, 1)],
    core: 0.12,
    dome: 1,
    lift: 0.1,
    flutter: 0.5,
    scatter: 0.12,
    clearance: 0.4,
  }),
} satisfies Record<string, FlowerProfile>;
