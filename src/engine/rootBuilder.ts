import { basis, BUTTRESS_PHASE, BUTTRESSES, resolveBasis, type BarkWriter, type RingSpec } from './barkWriter';
import type { LimbMetrics } from './limbMetrics';
import { fitScale, MOUND, moundHeight } from './stage';
import type { Skeleton } from './turtle';

const RINGS = 9;
const SIDES = 6;
const TAU = Math.PI * 2;
const ORIGIN_REACH = 0.02;
const MIN_SHARE = 0.6;
const BURIAL = 0.035;
const REACH_SHARE = 0.82;

export interface RootPlan {
  vertices: number;
  indices: number;
  write: (writer: BarkWriter) => void;
}

const NO_ROOTS: RootPlan = { vertices: 0, indices: 0, write: () => {} };
const hash = (value: number) => {
  const wave = Math.sin(value * 127.1 + 31.7) * 43758.5453;
  return wave - Math.floor(wave);
};

export function planRoots(skeleton: Skeleton, limbs: LimbMetrics, trunkRadius: number, woodiness: number, flare: number, detail: number): RootPlan {
  const { starts, ends, frames, parents, segmentRules, segmentCount } = skeleton;
  let trunk = -1;
  for (let i = 0; i < segmentCount && trunk < 0; i++) {
    const near = Math.hypot(starts[i * 3], starts[i * 3 + 1], starts[i * 3 + 2]) < ORIGIN_REACH;
    if (parents[i] < 0 && near && limbs.startRadius[i] >= trunkRadius * MIN_SHARE) trunk = i;
  }
  if (trunk < 0 || flare <= 0 || detail < 0.5) return NO_ROOTS;

  return {
    vertices: BUTTRESSES * (RINGS * (SIDES + 1) + 1),
    indices: BUTTRESSES * ((RINGS - 1) * SIDES * 6 + SIDES * 3),
    write: (writer) => {
      const o = trunk * 3;
      const girth = limbs.startRadius[trunk];
      const length = Math.hypot(ends[o] - starts[o], ends[o + 1] - starts[o + 1], ends[o + 2] - starts[o + 2]) || 1;
      resolveBasis((ends[o] - starts[o]) / length, (ends[o + 1] - starts[o + 1]) / length, (ends[o + 2] - starts[o + 2]) / length, frames[o], frames[o + 1], frames[o + 2]);
      const frame = Float64Array.from(basis);
      const reference = new Float32Array(3);
      const fit = fitScale({ height: limbs.height * 1.1, spread: limbs.spread * 1.15 });
      const longest = (MOUND.radius * REACH_SHARE) / fit;
      const spec = { sides: SIDES, flex: 0, limb: -1, rule: segmentRules[trunk], foot: 0, lump: 0.1, twist: 0 } as RingSpec;

      for (let root = 0; root < BUTTRESSES; root++) {
        const angle = (TAU * root - BUTTRESS_PHASE) / BUTTRESSES + (hash(root) - 0.5) * 0.3;
        const [outX, outZ] = [frame[0] * Math.cos(angle) + frame[3] * Math.sin(angle), frame[2] * Math.cos(angle) + frame[5] * Math.sin(angle)];
        const span = Math.hypot(outX, outZ) || 1;
        const [rx, rz] = [outX / span, outZ / span];
        const stretch = 2.6 + 1.4 * hash(root + 7);
        const thick = 0.85 + 0.3 * hash(root + 13);
        const swerve = hash(root + 19) * TAU;
        const at = (t: number): [number, number, number] => {
          const reach = girth * 0.7 + Math.max(0, Math.min(girth * stretch, longest - girth * 0.7)) * t;
          const drift = girth * 0.5 * Math.sin(t * 5.2 + swerve) * t;
          return [starts[o] + rx * reach - rz * drift, starts[o + 1] + girth * (1 - t) ** 2.4 + (moundHeight(reach * fit) * (1 - t * t) - BURIAL * t * t) / fit, starts[o + 2] + rz * reach + rx * drift];
        };

        reference.set([0, 1, 0]);
        let previous = -1;
        let path = 0;
        let [lastX, lastY, lastZ] = at(0);
        for (let ring = 0; ring < RINGS; ring++) {
          const t = ring / (RINGS - 1);
          const [x, y, z] = at(t);
          const [aheadX, aheadY, aheadZ] = at(Math.min(1, t + 0.05));
          const [behindX, behindY, behindZ] = at(Math.max(0, t - 0.05));
          const heading = Math.hypot(aheadX - behindX, aheadY - behindY, aheadZ - behindZ) || 1;
          path += Math.hypot(x - lastX, y - lastY, z - lastZ);
          [lastX, lastY, lastZ] = [x, y, z];
          spec.cx = x;
          spec.cy = y;
          spec.cz = z;
          spec.dx = (aheadX - behindX) / heading;
          spec.dy = (aheadY - behindY) / heading;
          spec.dz = (aheadZ - behindZ) / heading;
          spec.radius = girth * (0.38 * (1 - t) ** 1.3 + 0.04) * thick;
          spec.path = path;
          spec.grain = Math.sqrt(Math.min(1, spec.radius / trunkRadius)) * woodiness;
          spec.twist = path / (trunkRadius * 2) + swerve;
          const current = writer.ring(spec, reference, 0);
          if (previous >= 0) writer.band(previous, current, SIDES);
          previous = current;
        }
        const tip = spec.radius * 1.5;
        writer.cap(previous, SIDES, spec.cx + spec.dx * tip, spec.cy + spec.dy * tip, spec.cz + spec.dz * tip, spec.dx, spec.dy, spec.dz, path + tip);
      }
    },
  };
}
