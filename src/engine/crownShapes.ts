import { MOLD_BANDS, MOLD_SECTORS } from '@/types/botany';

export type CrownShape = 'dome' | 'round' | 'oval' | 'cone' | 'column' | 'vase' | 'umbrella' | 'weeping';

export const CLEARANCE: Record<CrownShape, number> = { dome: 0.2, round: 0.22, oval: 0.17, cone: 0.1, column: 0.07, vase: 0.28, umbrella: 0.5, weeping: 0 };

type Profile = (t: number) => number;
const arc = (low: number, power: number): Profile => (t) => Math.max(0, Math.sin(Math.PI * (low + (1 - low) * t) ** power)) ** 0.6;

const PROFILES: Record<CrownShape, Profile> = {
  dome: arc(0.2, 1.05),
  round: arc(0.08, 0.95),
  oval: arc(0.1, 0.8),
  cone: (t) => Math.min(1, 0.78 + t * 2.4) * (1 - t ** 1.25) ** 0.95 * 0.88 + 0.12 * (1 - t ** 6) + 0.03,
  column: (t) => Math.min(1, 0.6 + t * 2) * (1 - t ** 5) ** 0.7,
  vase: arc(0.02, 1.7),
  umbrella: (t) => 0.42 + 0.58 * Math.sin(Math.PI * Math.min(1, 0.12 + 0.62 * t)) ** 1.4 * (t > 0.9 ? 1 - (t - 0.9) * 4 : 1),
  weeping: (t) => Math.min(1, 0.88 + t) * (1 - t ** 3.4) ** 0.6,
};

const LIMITS = { least: 0.4, most: 2.2 } as const;
const OUTER = 0.94;
const SPARSE = 6;
const OPEN = 4;
const SLACK = 1.04;
const BALANCE = { least: 0.62, most: 1.7 } as const;

export interface Sample {
  height: number;
  reach: number;
  sector: number;
}

const hold = (value: number) => Math.min(LIMITS.most, Math.max(LIMITS.least, value));

export function outerReach(reaches: number[]): number {
  if (reaches.length === 0) return 0;
  reaches.sort((a, b) => a - b);
  return reaches[Math.min(reaches.length - 1, Math.floor(reaches.length * OUTER))];
}

export function shapeCrown(samples: readonly Sample[], top: number, radius: number, overhang: number, crown: CrownShape | undefined): number[] | undefined {
  if (samples.length === 0) return undefined;
  const room = Math.max(radius * 0.25, radius - overhang);
  if (!crown) {
    const factor = hold(room / (outerReach(samples.map(({ reach }) => reach)) || room));
    return Math.abs(factor - 1) < 0.05 ? undefined : new Array<number>(MOLD_BANDS).fill(factor);
  }

  const heights = samples.map(({ height }) => height).sort((a, b) => a - b);
  const base = heights[Math.floor(heights.length * 0.03)];
  const step = top / (MOLD_BANDS - 1);
  const raw = Array.from({ length: MOLD_BANDS }, (_, band) => {
    const middle = band * step;
    const near = samples.filter(({ height }) => Math.abs(height - middle) < step * 0.75);
    if (near.length < SPARSE || middle < base - step * 0.5) return 0;
    const t = Math.min(1, Math.max(0, (middle - base) / (top - base || 1)));
    return hold((room * PROFILES[crown](t)) / (outerReach(near.map(({ reach }) => reach)) || room));
  });
  const first = raw.find((factor) => factor > 0) ?? 1;
  let last = first;
  const filled = raw.map((factor) => (last = factor || last));
  const bands = filled.map((factor, band) => (filled[Math.max(0, band - 1)] + 2 * factor + filled[Math.min(MOLD_BANDS - 1, band + 1)]) / 4);

  const shares: number[][] = Array.from({ length: MOLD_SECTORS }, () => []);
  for (const { height, reach, sector } of samples) {
    if (height < base) continue;
    const t = Math.min(1, (height - base) / (top - base || 1));
    shares[sector].push((reach * bands[Math.min(MOLD_BANDS - 1, Math.round(height / step))]) / (room * Math.max(0.3, PROFILES[crown](t))));
  }
  const sectors = shares.map((share) => (share.length < SPARSE ? BALANCE.most : Math.min(BALANCE.most, Math.max(BALANCE.least, 1 / (outerReach(share) || 1)))));
  const hull = Array.from({ length: MOLD_BANDS }, (_, band) => {
    const t = (band * step - base) / (top - base || 1);
    return t < -0.06 ? OPEN : Math.min(OPEN, (room * PROFILES[crown](Math.min(1, Math.max(0, t))) * SLACK) / top);
  });
  return [...bands, ...sectors, ...hull];
}
