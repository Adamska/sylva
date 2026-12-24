import type { Grammar, PlantForm } from '@/types/botany';
import { findProps } from './propRoots';
import type { Skeleton } from './turtle';

export interface LimbMetrics {
  startRadius: Float32Array;
  endRadius: Float32Array;
  startFlex: Float32Array;
  endFlex: Float32Array;
  startPath: Float32Array;
  endPath: Float32Array;
  continuation: Int32Array;
  continues: Uint8Array;
  height: number;
  spread: number;
}

const MIN_RADIUS_RATIO = 0.028;
const TIP_TAPER = 0.45;
const JOINT_EPSILON = 1e-4;
const FORK_FROM = 0.97;
const FORK_SPAN = 0.17;
const FORK_FILL = 0.88;
const WHORL = 5;
const WHORL_SHARE = 0.4;
const CROWN_TAPER = 0.85;
const PROP_SHARE = 0.05;

export function measureLimbs(skeleton: Skeleton, grammar: Grammar, form: PlantForm): LimbMetrics {
  const { segmentCount: count, starts, ends, parents } = skeleton;
  const lengths = new Float32Array(count);
  const weights = new Float32Array(count);
  const continuation = new Int32Array(count).fill(-1);
  const continues = new Uint8Array(count);
  const startRadius = new Float32Array(count);
  const endRadius = new Float32Array(count);
  const startFlex = new Float32Array(count);
  const endFlex = new Float32Array(count);
  const startPath = new Float32Array(count);
  const endPath = new Float32Array(count);

  let height = 0;
  let spread = 0;
  for (let i = 0; i < count; i++) {
    const o = i * 3;
    lengths[i] = Math.hypot(ends[o] - starts[o], ends[o + 1] - starts[o + 1], ends[o + 2] - starts[o + 2]);
    height = Math.max(height, ends[o + 1]);
    spread = Math.max(spread, Math.hypot(ends[o], ends[o + 2]));
  }

  const props = form.woody && form.stature ? findProps(skeleton, height) : new Uint8Array(count);
  const total = lengths.reduce((sum, length) => sum + length, 0);
  for (let i = 0; i < count; i++) if (props[i]) weights[i] = total * PROP_SHARE;

  const forks = new Float32Array(count);
  const children = new Uint8Array(count);
  let rootWeight = 0;
  for (let i = count - 1; i >= 0; i--) {
    weights[i] += lengths[i];
    const parent = parents[i];
    if (parent >= 0) weights[parent] += weights[i];
    else rootWeight = Math.max(rootWeight, weights[i]);
  }

  for (let i = 0; i < count; i++) {
    const parent = parents[i];
    if (parent < 0) continue;
    const o = i * 3;
    const p = parent * 3;
    const gap = Math.hypot(starts[o] - ends[p], starts[o + 1] - ends[p + 1], starts[o + 2] - ends[p + 2]);
    if (gap > JOINT_EPSILON) continue;
    forks[parent] += weights[i];
    children[parent] = Math.min(255, children[parent] + 1);
    const rival = continuation[parent];
    if (rival < 0 || weights[i] > weights[rival]) continuation[parent] = i;
  }
  const crowned = new Uint8Array(count);
  for (let i = 0; i < count; i++) {
    const next = continuation[i];
    if (!form.posed || next < 0 || children[i] < WHORL || weights[next] > forks[i] * WHORL_SHARE) continue;
    continuation[i] = -1;
    crowned[i] = 1;
  }
  for (let i = 0; i < count; i++) {
    if (continuation[i] >= 0) continues[continuation[i]] = 1;
  }

  const exponent = -Math.log2(grammar.radiusScale);
  const minRadius = form.trunkRadius * MIN_RADIUS_RATIO;
  const radiusFor = (weight: number) =>
    Math.max(minRadius, form.trunkRadius * (weight / (rootWeight || 1)) ** exponent);

  let longestPath = 0;
  for (let i = 0; i < count; i++) {
    const parent = parents[i];
    startPath[i] = parent >= 0 ? endPath[parent] : 0;
    endPath[i] = startPath[i] + lengths[i];
    longestPath = Math.max(longestPath, endPath[i]);
  }

  const flexFor = (radius: number, path: number) => {
    const slenderness = 1 - Math.sqrt(Math.min(1, radius / form.trunkRadius));
    return Math.min(1, 0.6 * slenderness + 0.4 * (path / (longestPath || 1)));
  };

  const turnAt = (i: number, next: number) => {
    const [a, b] = [i * 3, next * 3];
    const along = (ends[a] - starts[a]) * (ends[b] - starts[b]) + (ends[a + 1] - starts[a + 1]) * (ends[b + 1] - starts[b + 1]) + (ends[a + 2] - starts[a + 2]) * (ends[b + 2] - starts[b + 2]);
    return Math.min(1, Math.max(0, (FORK_FROM - along / (lengths[i] * lengths[next] || 1)) / FORK_SPAN));
  };

  for (let i = 0; i < count; i++) {
    const parent = parents[i];
    const next = continuation[i];
    startRadius[i] = continues[i] ? endRadius[parent] : radiusFor(weights[i]);
    endRadius[i] = startRadius[i] * (crowned[i] ? CROWN_TAPER : TIP_TAPER);
    if (next >= 0) {
      const slim = radiusFor(weights[next]);
      endRadius[i] = Math.min(startRadius[i], slim + Math.max(0, radiusFor(forks[i]) * FORK_FILL - slim) * turnAt(i, next));
    }
    startFlex[i] = parent >= 0 ? endFlex[parent] : 0;
    endFlex[i] = props[i] ? startFlex[i] : Math.max(startFlex[i], flexFor(endRadius[i], endPath[i]));
  }

  return { startRadius, endRadius, startFlex, endFlex, startPath, endPath, continuation, continues, height, spread };
}
