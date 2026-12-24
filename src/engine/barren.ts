import { createRng } from './random';
import { ORGAN_NODE, type Skeleton } from './turtle';

const LEAST_LEAVES = 60;
const ROOT_ZONE = 0.08;

const picker =
  (kept: readonly number[]) =>
  <Buffer extends Float32Array | Int32Array | Uint8Array>(source: Buffer, width: number): Buffer => {
    const target = source.slice(0, kept.length * width) as Buffer;
    kept.forEach((item, index) => target.set(source.subarray(item * width, item * width + width), index * width));
    return target;
  };

export function dropBarren(skeleton: Skeleton): Skeleton {
  const { segmentCount, starts, ends, parents, leafCount, leafSegments } = skeleton;
  if (leafCount < LEAST_LEAVES) return skeleton;
  const bearing = new Uint8Array(segmentCount);
  for (let leaf = 0; leaf < leafCount; leaf++) if (leafSegments[leaf] >= 0) bearing[leafSegments[leaf]] = 1;
  let top = 0;
  for (let i = 0; i < segmentCount; i++) top = Math.max(top, ends[i * 3 + 1]);
  for (let i = 0; i < segmentCount; i++) if (ends[i * 3 + 1] < starts[i * 3 + 1] && ends[i * 3 + 1] < top * ROOT_ZONE) bearing[i] = 1;
  for (let i = segmentCount - 1; i >= 0; i--) if (bearing[i] && parents[i] >= 0) bearing[parents[i]] = 1;

  const renamed = new Int32Array(segmentCount).fill(-1);
  const kept: number[] = [];
  for (let i = 0; i < segmentCount; i++) {
    if (!bearing[i]) continue;
    renamed[i] = kept.length;
    kept.push(i);
  }
  if (kept.length === segmentCount) return skeleton;
  const pick = picker(kept);

  return {
    ...skeleton,
    segmentCount: kept.length,
    starts: pick(skeleton.starts, 3),
    ends: pick(skeleton.ends, 3),
    frames: pick(skeleton.frames, 3),
    parents: pick(skeleton.parents, 1).map((parent) => (parent < 0 ? parent : renamed[parent])),
    segmentRules: pick(skeleton.segmentRules, 1),
    leafSegments: leafSegments.map((segment) => (segment < 0 ? segment : renamed[segment])),
  };
}

const OUTWARD = 2.2;
const SUNWARD = 0.7;

export function thinCrop(skeleton: Skeleton, crop: number, seed: number): Skeleton {
  const { leafCount, leafKinds, leafOrigins } = skeleton;
  const organs: { node: number; score: number }[] = [];
  let [reach, high, low] = [0.001, -Infinity, Infinity];
  for (let node = 0; node < leafCount; node++) {
    reach = Math.max(reach, Math.hypot(leafOrigins[node * 3], leafOrigins[node * 3 + 2]));
    high = Math.max(high, leafOrigins[node * 3 + 1]);
    low = Math.min(low, leafOrigins[node * 3 + 1]);
    if (leafKinds[node] === ORGAN_NODE) organs.push({ node, score: 0 });
  }
  if (organs.length <= crop) return skeleton;
  const rng = createRng(seed ^ 0x2f6e2b1);
  const middle = (high + low) / 2;
  for (const organ of organs) {
    const o = organ.node * 3;
    const rise = (leafOrigins[o + 1] - middle) / (high - middle || 1);
    const outward = Math.hypot(leafOrigins[o] / reach, leafOrigins[o + 2] / reach, rise);
    organ.score = rng() + OUTWARD * Math.min(1, outward) + SUNWARD * rise;
  }
  organs.sort((a, b) => b.score - a.score);
  const dropped = new Set(organs.slice(crop).map(({ node }) => node));
  const kept: number[] = [];
  for (let node = 0; node < leafCount; node++) if (!dropped.has(node)) kept.push(node);
  const pick = picker(kept);
  return {
    ...skeleton,
    leafCount: kept.length,
    leafOrigins: pick(leafOrigins, 3),
    leafHeadings: pick(skeleton.leafHeadings, 3),
    leafNormals: pick(skeleton.leafNormals, 3),
    leafScales: pick(skeleton.leafScales, 1),
    leafSegments: pick(skeleton.leafSegments, 1),
    leafRules: pick(skeleton.leafRules, 1),
    leafKinds: pick(leafKinds, 1),
  };
}
