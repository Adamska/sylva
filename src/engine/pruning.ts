import type { LimbMetrics } from './limbMetrics';
import type { Skeleton } from './turtle';

const REACH = 0.35;

function gap(px: number, py: number, pz: number, starts: Float32Array, ends: Float32Array, o: number): number {
  const [ax, ay, az] = [starts[o], starts[o + 1], starts[o + 2]];
  const [dx, dy, dz] = [ends[o] - ax, ends[o + 1] - ay, ends[o + 2] - az];
  const along = Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy + (pz - az) * dz) / (dx * dx + dy * dy + dz * dz || 1)));
  return Math.hypot(px - ax - dx * along, py - ay - dy * along, pz - az - dz * along);
}

export function pruneSkeleton(skeleton: Skeleton, limbs: LimbMetrics, cuts: readonly number[]): Skeleton {
  const { segmentCount, starts, ends, parents, leafCount, leafSegments } = skeleton;
  const pruned = new Uint8Array(segmentCount);
  for (let cut = 0; cut + 2 < cuts.length; cut += 3) {
    let nearest = -1;
    let best = REACH;
    for (let i = 0; i < segmentCount; i++) {
      const distance = gap(cuts[cut], cuts[cut + 1], cuts[cut + 2], starts, ends, i * 3) - limbs.startRadius[i];
      if (distance < best) [nearest, best] = [i, distance];
    }
    if (nearest >= 0 && parents[nearest] >= 0) pruned[nearest] = 1;
  }

  let removed = 0;
  for (let i = 0; i < segmentCount; i++) {
    const parent = parents[i];
    if (parent < 0) continue;
    if (pruned[parent]) pruned[i] = 1;
    if (!pruned[i]) continue;
    removed++;
    if (limbs.continuation[parent] === i) limbs.continuation[parent] = -1;
  }
  if (removed === 0) return skeleton;

  const kept: number[] = [];
  for (let leaf = 0; leaf < leafCount; leaf++) if (leafSegments[leaf] < 0 || !pruned[leafSegments[leaf]]) kept.push(leaf);
  const pick = <Buffer extends Float32Array | Int32Array | Uint8Array>(source: Buffer, width: number): Buffer => {
    const target = source.slice(0, kept.length * width) as Buffer;
    kept.forEach((leaf, index) => target.set(source.subarray(leaf * width, leaf * width + width), index * width));
    return target;
  };

  return {
    ...skeleton,
    pruned,
    leafCount: kept.length,
    leafOrigins: pick(skeleton.leafOrigins, 3),
    leafHeadings: pick(skeleton.leafHeadings, 3),
    leafNormals: pick(skeleton.leafNormals, 3),
    leafScales: pick(skeleton.leafScales, 1),
    leafSegments: pick(skeleton.leafSegments, 1),
    leafRules: pick(skeleton.leafRules, 1),
    leafKinds: pick(skeleton.leafKinds, 1),
  };
}
