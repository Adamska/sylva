import { fitScale, MOUND } from './stage';
import type { Skeleton } from './turtle';

const BED_SHARE = 0.84;

export function gatherFeet(skeleton: Skeleton): Skeleton {
  const { segmentCount, starts, ends, parents, leafCount, leafOrigins, leafSegments } = skeleton;
  let far = 0;
  let height = 0;
  let spread = 0;
  for (let i = 0; i < segmentCount; i++) {
    const o = i * 3;
    height = Math.max(height, ends[o + 1]);
    spread = Math.max(spread, Math.hypot(ends[o], ends[o + 2]));
    if (parents[i] < 0) far = Math.max(far, Math.hypot(starts[o], starts[o + 2]));
  }
  const room = (MOUND.radius * BED_SHARE) / fitScale({ height: height * 1.1, spread: spread * 1.1 });
  if (far <= room) return skeleton;

  const pull = room / far - 1;
  const shift = new Float32Array(segmentCount * 2);
  const move = (points: Float32Array, o: number, x: number, z: number) => {
    points[o] += x;
    points[o + 2] += z;
  };
  for (let i = 0; i < segmentCount; i++) {
    const [o, parent] = [i * 3, parents[i]];
    shift.set(parent < 0 ? [starts[o] * pull, starts[o + 2] * pull] : [shift[parent * 2], shift[parent * 2 + 1]], i * 2);
    move(starts, o, shift[i * 2], shift[i * 2 + 1]);
    move(ends, o, shift[i * 2], shift[i * 2 + 1]);
  }
  for (let leaf = 0; leaf < leafCount; leaf++) {
    const [o, segment] = [leaf * 3, leafSegments[leaf]];
    if (segment < 0) move(leafOrigins, o, leafOrigins[o] * pull, leafOrigins[o + 2] * pull);
    else move(leafOrigins, o, shift[segment * 2], shift[segment * 2 + 1]);
  }
  return skeleton;
}
