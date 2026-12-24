import { isFestive, type PlantForm } from '@/types/botany';
import type { LimbMetrics } from './limbMetrics';
import type { Skeleton } from './turtle';

export const LIMB_CAPACITY = 1024;
export const LIMB_STRIDE = 10;
const MAX_RANK = 3;
const LEAST_SHARE = 0.03;

export interface LimbPlan {
  table: Float32Array;
  owner: Int16Array;
}

export function planLimbs(skeleton: Skeleton, metrics: LimbMetrics, form: PlantForm, detail: number): LimbPlan {
  const { segmentCount: count, starts, ends, parents } = skeleton;
  const { continues, startPath, endPath, startRadius } = metrics;
  const axis = new Int32Array(count);
  const tip = new Int32Array(count);
  const load = new Float32Array(count);
  const rank = new Uint8Array(count);

  for (let i = 0; i < count; i++) {
    const parent = parents[i];
    axis[i] = continues[i] ? axis[parent] : i;
    tip[axis[i]] = i;
    if (axis[i] === i) rank[i] = parent >= 0 ? Math.min(255, rank[axis[parent]] + 1) : 0;
  }
  for (let i = count - 1; i >= 0; i--) {
    load[i] += endPath[i] - startPath[i];
    if (parents[i] >= 0) load[parents[i]] += load[i];
  }

  const deepest = isFestive(form) ? 0 : MAX_RANK;
  const shortest = metrics.height * LEAST_SHARE;
  const candidates: number[] = [];
  for (let i = 0; i < count; i++) {
    if (axis[i] !== i || rank[i] > deepest) continue;
    if (rank[i] === 0 || endPath[tip[i]] - startPath[i] > shortest) candidates.push(i);
  }
  const chosen = candidates.sort((a, b) => load[b] - load[a] || a - b).slice(0, Math.floor(LIMB_CAPACITY * Math.min(1, detail)));

  const slot = new Int16Array(count).fill(-1);
  const kept: number[] = [];
  const isKept = new Uint8Array(count);
  for (const base of chosen) isKept[base] = 1;
  for (const base of chosen.sort((a, b) => a - b)) {
    const parent = parents[base];
    if (parent >= 0 && !isKept[axis[parent]]) continue;
    slot[base] = kept.length;
    kept.push(base);
  }

  const owner = new Int16Array(count).fill(-1);
  for (let i = 0; i < count; i++) owner[i] = slot[axis[i]] >= 0 ? slot[axis[i]] : parents[i] >= 0 ? owner[parents[i]] : -1;

  const table = new Float32Array(Math.max(1, kept.length) * LIMB_STRIDE);
  if (kept.length === 0) table.set([0, 0, 0, 0, 1, 0, 1, form.trunkRadius, -1, 0]);
  kept.forEach((base, index) => {
    const [from, to] = [base * 3, tip[base] * 3];
    const [dx, dy, dz] = [ends[to] - starts[from], ends[to + 1] - starts[from + 1], ends[to + 2] - starts[from + 2]];
    const span = Math.hypot(dx, dy, dz) || 1;
    const parent = parents[base] >= 0 ? owner[parents[base]] : -1;
    table.set([starts[from], starts[from + 1], starts[from + 2], dx / span, dy / span, dz / span, span, startRadius[base], parent, rank[base]], index * LIMB_STRIDE);
  });
  return { table, owner };
}
