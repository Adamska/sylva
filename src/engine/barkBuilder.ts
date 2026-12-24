import type { BarkStyle, PlantForm } from '@/types/botany';
import { BarkWriter, type RingSpec } from './barkWriter';
import type { Canopy } from './canopy';
import type { LimbMetrics } from './limbMetrics';
import type { MeshData } from './meshData';
import { planRoots } from './rootBuilder';
import { isCactus, ribCount, SIDES_PER_RIB, type Areoles } from './spineBuilder';
import type { Skeleton } from './turtle';

const MIN_SIDES = 3;
const MAX_SIDES = 16;
const FOOT_FLARE = 0.34;
const FOOT_REACH = 1.5;
const FLARED_BARK: ReadonlySet<BarkStyle> = new Set(['furrowed', 'plated', 'smooth', 'papery', 'banded', 'flaky', 'fibrous']);
const GREEN_STEM_RADIUS = 0.05;
const WOODY_TRUNK_RADIUS = 0.12;
const SHAPED_SHARE = 0.18;
const THICK_SHARE = 0.35;
const MAX_CUTS = 8;
const COLLAR = 0.45;
const DOME_CUTS = 12;
const DOME_TIP = 0.16;
const LUMP = 0.07;
const BARE_FROM = 2.5;
const BARE_SPAN = 3;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export function buildBarkMesh(skeleton: Skeleton, limbs: LimbMetrics, form: Pick<PlantForm, 'trunkRadius' | 'barkStyle' | 'woody'>, detail: number, canopy: Canopy, owner: Int16Array, areoles?: Areoles): MeshData {
  const { trunkRadius } = form;
  const { segmentCount: count, starts, ends, frames, parents, segmentRules, pruned } = skeleton;
  const { startRadius, endRadius, startFlex, endFlex, startPath, endPath, continuation, continues } = limbs;
  const woodiness = form.barkStyle === 'ribbed' ? 1 : form.woody !== undefined ? Number(form.woody) : clamp((trunkRadius - GREEN_STEM_RADIUS) / (WOODY_TRUNK_RADIUS - GREEN_STEM_RADIUS), 0, 1);
  const slender = clamp((0.44 - trunkRadius) / 0.2, 0, 1);
  let lowest = Infinity;
  for (let leaf = 0; leaf < skeleton.leafCount; leaf++) lowest = Math.min(lowest, skeleton.leafOrigins[leaf * 3 + 1]);
  const bare = clamp((lowest / trunkRadius - BARE_FROM) / BARE_SPAN, 0, 1);
  const flare = FLARED_BARK.has(form.barkStyle) ? FOOT_FLARE * woodiness * slender * bare : 0;
  const shapely = woodiness > 0 && detail >= 0.5;
  const domed = form.barkStyle === 'ribbed';
  const ribs = isCactus(form) && detail >= 0.5 ? ribCount(trunkRadius) : 0;

  const sides = new Uint8Array(count);
  const cuts = new Uint8Array(count);
  const lengths = new Float32Array(count);
  const directions = new Float32Array(count * 3);
  let vertexTotal = 0;
  let indexTotal = 0;
  for (let i = 0; i < count; i++) {
    const o = i * 3;
    lengths[i] = Math.hypot(ends[o] - starts[o], ends[o + 1] - starts[o + 1], ends[o + 2] - starts[o + 2]) || 1;
    directions.set([(ends[o] - starts[o]) / lengths[i], (ends[o + 1] - starts[o + 1]) / lengths[i], (ends[o + 2] - starts[o + 2]) / lengths[i]], o);
    if (pruned?.[i]) continue;
    const share = startRadius[i] / trunkRadius;
    const wanted = Math.round((3.4 + 12.6 * Math.sqrt(Math.min(1, share))) * detail);
    sides[i] = ribs > 0 ? ribs * SIDES_PER_RIB : continues[i] ? sides[parents[i]] : clamp(wanted, MIN_SIDES, MAX_SIDES);
    const even = share >= THICK_SHARE ? clamp(Math.round(lengths[i] / (startRadius[i] * 1.8)), 1, MAX_CUTS) : 1;
    cuts[i] = !shapely || share < SHAPED_SHARE ? 1 : continues[i] ? even : Math.max(2, even);
    const terminal = continuation[i] < 0;
    if (domed && terminal) cuts[i] = DOME_CUTS;
    vertexTotal += (sides[i] + 1) * (cuts[i] + (continues[i] ? 0 : 1)) + (terminal ? 1 : 0);
    indexTotal += sides[i] * (cuts[i] * 6 + (terminal ? 3 : 0));
  }

  const roots = planRoots(skeleton, limbs, trunkRadius, woodiness, flare, detail);
  const writer = new BarkWriter(vertexTotal + roots.vertices, indexTotal + roots.indices, canopy);
  const references = new Float32Array(count * 3);
  const endRings = new Uint32Array(count);
  const spec = {} as RingSpec;

  for (let i = 0; i < count; i++) {
    if (pruned?.[i]) continue;
    const o = i * 3;
    const parent = parents[i];
    const next = continuation[i];
    const lateral = !continues[i] && parent >= 0;
    const rounded = domed && next < 0;
    const dense = !rounded && !continues[i] && cuts[i] > 1;
    const taper = cuts[i] === 1 ? 1 : parent < 0 ? 1.7 : 1.2 + clamp(startRadius[i] / endRadius[i] - 1.25, 0, 1) * 1.8;
    const collar = lateral && cuts[i] > 1 ? clamp((endRadius[parent] * 0.92) / startRadius[i] - 1, 0, COLLAR) : 0;
    const sway = cuts[i] > 1 ? Math.min(lengths[i] * 0.035, startRadius[i] * 0.3) * (i % 2 ? 1 : -1) : 0;
    references.set(continues[i] ? references.subarray(parent * 3, parent * 3 + 3) : frames.subarray(o, o + 3), o);
    const [bendX, bendY, bendZ] = [references[o], references[o + 1], references[o + 2]];

    let jx = directions[o];
    let jy = directions[o + 1];
    let jz = directions[o + 2];
    if (next >= 0) {
      const sx = jx + directions[next * 3];
      const sy = jy + directions[next * 3 + 1];
      const sz = jz + directions[next * 3 + 2];
      const joint = Math.hypot(sx, sy, sz);
      if (joint > 1e-4) [jx, jy, jz] = [sx / joint, sy / joint, sz / joint];
    }

    spec.ribs = ribs;
    spec.sides = sides[i];
    spec.rule = segmentRules[i];
    spec.limb = owner[i];
    let previous = continues[i] ? endRings[parent] : -1;
    for (let cut = previous < 0 ? 0 : 1; cut <= cuts[i]; cut++) {
      const t = rounded ? 1 - (1 - cut / cuts[i]) ** 2 : dense ? (cut / cuts[i]) ** 1.7 : cut / cuts[i];
      const atEnd = cut === cuts[i];
      const lean = sway * Math.sin(Math.PI * t);
      const left = Math.min(1, ((1 - t) * lengths[i]) / Math.min(startRadius[i], lengths[i] * 0.8));
      const bare = rounded ? startRadius[i] * Math.max(DOME_TIP, Math.sqrt(1 - (1 - left) ** 2)) : endRadius[i] + (startRadius[i] - endRadius[i]) * (1 - t) ** taper;
      spec.path = startPath[i] + (endPath[i] - startPath[i]) * t;
      spec.cx = starts[o] + (ends[o] - starts[o]) * t + bendX * lean;
      spec.cy = starts[o + 1] + (ends[o + 1] - starts[o + 1]) * t + bendY * lean;
      spec.cz = starts[o + 2] + (ends[o + 2] - starts[o + 2]) * t + bendZ * lean;
      [spec.dx, spec.dy, spec.dz] = atEnd ? [jx, jy, jz] : [directions[o], directions[o + 1], directions[o + 2]];
      spec.radius = bare * (1 + collar * Math.exp((-t * lengths[i]) / (startRadius[i] * 1.3)));
      spec.flex = startFlex[i] + (endFlex[i] - startFlex[i]) * t;
      spec.grain = Math.sqrt(Math.min(1, bare / trunkRadius)) * woodiness;
      spec.foot = flare * Math.exp(-spec.path / (trunkRadius * FOOT_REACH));
      spec.lump = shapely ? LUMP * spec.grain * spec.grain : 0;
      spec.twist = spec.path / (trunkRadius * 3);
      const ring = writer.ring(spec, references, o);
      if (previous >= 0) writer.band(previous, ring, sides[i]);
      if (previous >= 0 && ribs > 0 && areoles) writer.sprout(previous, ring, ribs, areoles);
      previous = ring;
    }
    endRings[i] = previous;

    if (next < 0) {
      const bulge = rounded ? startRadius[i] * 0.01 : endRadius[i] * 0.8;
      writer.cap(previous, sides[i], ends[o] + jx * bulge, ends[o + 1] + jy * bulge, ends[o + 2] + jz * bulge, jx, jy, jz, endPath[i] + bulge);
    }
  }

  roots.write(writer);
  return writer.toMesh();
}
