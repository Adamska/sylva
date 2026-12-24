import { createRng } from '@/engine/random';

const SIZE = 4096;
const MASK = SIZE - 1;
const FINENESS = 16;

const ramp = (() => {
  const rng = createRng(20261224);
  const nodes = Float32Array.from({ length: SIZE / FINENESS }, () => rng() * 2 - 1);
  const at = (node: number) => nodes[node % nodes.length];
  return Float32Array.from({ length: SIZE + 1 }, (_, sample) => {
    const node = Math.floor(sample / FINENESS) + nodes.length;
    const t = (sample % FINENESS) / FINENESS;
    const [a, b, c, d] = [at(node - 1), at(node), at(node + 1), at(node + 2)];
    return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  });
})();

export function eddy(turns: number): number {
  const place = (turns - Math.floor(turns / 256) * 256) * FINENESS;
  const sample = Math.floor(place);
  const from = ramp[sample & MASK];
  return from + (ramp[(sample + 1) & MASK] - from) * (place - sample);
}

export const FULL_WIND = 10;
const BREEZE = 0.6;
const BUILD_UP = 1.4;

export const windForce = (strength: number) => BREEZE * strength ** BUILD_UP;

const LULLS = 23;
const SWEEPS = 9;
const PUFFS = 4.6;

export interface Gusts {
  clock: number;
  mean: number;
  turbulence: number;
}

const BUFFET = 0.55;
const SLOW = 0.36;
const QUICK = 0.8;
const PATCH = 15;
const APART = 0.5;

const flow = new Float64Array(3);

export function windAt({ clock, mean, turbulence }: Gusts, along: number, across: number, rise: number, own: number, hertz: number): Float64Array {
  const shelter = Math.min(1.12, Math.max(0.5, (Math.max(0.05, rise) / 10) ** 0.14));
  const speed = mean * shelter;
  const local = clock - along / Math.max(2.5, mean);
  const drift = across / 14;
  const lull = 0.5 + 0.5 * eddy(local / LULLS + 11.3);
  const sweep = Math.max(-0.5, eddy(local / SWEEPS + drift * 0.6)) + 0.12;
  const puff = eddy(local / PUFFS + 51.7 + drift);
  const surge = Math.max(0.04, 0.5 + 0.55 * lull + turbulence * (0.6 * sweep + 0.24 * puff));
  const place = (across + 0.6 * rise) / PATCH + own * APART;
  const lively = Math.min(0.5, Math.max(0, hertz - SLOW));
  const slow = local * SLOW + place;
  const quick = local * QUICK + place * 1.7;
  const roll = (at: number) => (1 - lively) * eddy(slow + at) + lively * eddy(quick + at * 1.9);
  const churn = speed * turbulence * BUFFET * (0.3 + 0.7 * surge);
  const veer = turbulence * 0.34 * eddy(local / 7.1 + 171.3 + drift);
  flow[0] = speed * surge + churn * roll(97.1);
  flow[1] = speed * veer * (0.4 + 0.6 * surge) + churn * 0.8 * roll(33.3);
  flow[2] = churn * 0.5 * roll(71.9);
  return flow;
}
