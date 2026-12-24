import { MOLD_BANDS, MOLD_SECTORS, type PlantForm } from '@/types/botany';
import { findProps } from './propRoots';
import type { Skeleton } from './turtle';

function topOf({ segmentCount, ends, leafCount, leafOrigins }: Skeleton): number {
  let top = 0;
  for (let i = 0; i < segmentCount; i++) top = Math.max(top, ends[i * 3 + 1]);
  for (let leaf = 0; leaf < leafCount; leaf++) top = Math.max(top, leafOrigins[leaf * 3 + 1]);
  return top;
}

const STEM_ZONE = 0.12;
const LIFT = 0.82;
const OVERRUN = 0.3;
const CROWDED = 0.35;

export const sectorAt = (x: number, z: number) => ((Math.atan2(z, x) / (Math.PI * 2) + 1) % 1) * MOLD_SECTORS;

function sectorFactor(mold: readonly number[], x: number, z: number): number {
  if (mold.length <= MOLD_BANDS) return 1;
  const at = sectorAt(x, z);
  const low = Math.floor(at) % MOLD_SECTORS;
  const blend = at - Math.floor(at);
  const ease = blend * blend * (3 - 2 * blend);
  return mold[MOLD_BANDS + low] * (1 - ease) + mold[MOLD_BANDS + ((low + 1) % MOLD_SECTORS)] * ease;
}

function holdProps({ segmentCount, starts, ends, parents, ...rest }: Skeleton, top: number): () => void {
  const props = findProps({ segmentCount, starts, ends, parents, ...rest }, top);
  const held: [Float32Array, number, Float32Array][] = [];
  for (let i = 0; i < segmentCount; i++) {
    if (props[i]) held.push([ends, i, ends.slice(i * 3, i * 3 + 3)]);
    if (parents[i] >= 0 && props[parents[i]]) held.push([starts, i, starts.slice(i * 3, i * 3 + 3)]);
  }
  return () => held.forEach(([points, i, point]) => points.set(point, i * 3));
}

export function moldSkeleton(skeleton: Skeleton, { mold, clear, crest = 1 }: Pick<PlantForm, 'mold' | 'clear' | 'crest'>): Skeleton {
  const top = mold ? topOf(skeleton) : 0;
  if (!mold || top <= 0) return skeleton;
  const floor = (clear ?? 0) * top;
  const summit = crest * top;
  const hull = mold.length > MOLD_BANDS + MOLD_SECTORS ? mold.slice(MOLD_BANDS + MOLD_SECTORS) : null;
  const press = (points: Float32Array) => {
    for (let o = 0; o < points.length; o += 3) {
      const band = Math.min(MOLD_BANDS - 1, Math.max(0, (points[o + 1] / top) * (MOLD_BANDS - 1)));
      const low = Math.min(MOLD_BANDS - 2, Math.floor(band));
      const factor = (mold[low] + (mold[low + 1] - mold[low]) * (band - low)) * sectorFactor(mold, points[o], points[o + 2]);
      if (points[o + 1] < floor) {
        const away = Math.min(1, Math.hypot(points[o], points[o + 2]) / (top * STEM_ZONE));
        points[o + 1] += (floor - points[o + 1]) * LIFT * away * away * (3 - 2 * away);
      }
      points[o] *= factor;
      points[o + 2] *= factor;
      const reach = Math.hypot(points[o], points[o + 2]);
      const bound = hull ? (hull[low] + (hull[low + 1] - hull[low]) * (band - low)) * top : reach;
      if (reach > bound) {
        const drawn = (bound + (reach - bound) * OVERRUN) / reach;
        points[o] *= drawn;
        points[o + 2] *= drawn;
      }
      if (points[o + 1] > summit) points[o + 1] = summit + (points[o + 1] - summit) * CROWDED;
    }
  };
  const restore = holdProps(skeleton, top);
  press(skeleton.starts);
  press(skeleton.ends);
  press(skeleton.leafOrigins);
  restore();
  return skeleton;
}
