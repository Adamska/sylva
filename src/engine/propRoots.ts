import type { Skeleton } from './turtle';

const GROUND_ZONE = 0.05;
const LEAST_DROP = 0.1;

export function findProps({ segmentCount, starts, ends, parents, leafCount, leafSegments }: Skeleton, top: number): Uint8Array {
  const props = new Uint8Array(segmentCount);
  const busy = new Uint8Array(segmentCount);
  for (let leaf = 0; leaf < leafCount; leaf++) if (leafSegments[leaf] >= 0) busy[leafSegments[leaf]] = 1;
  for (let i = segmentCount - 1; i >= 0; i--) {
    const drop = starts[i * 3 + 1] - ends[i * 3 + 1];
    const carries = props[i] === 1;
    props[i] = Number(!busy[i] && (carries ? drop > 0 : drop > top * LEAST_DROP && ends[i * 3 + 1] < top * GROUND_ZONE));
    const parent = parents[i];
    if (parent < 0) continue;
    if (props[i]) props[parent] = 1;
    else busy[parent] = 1;
  }
  return props;
}
