import type { PlantForm } from '@/types/botany';
import { bladeIndexCount, bladeVertexCount, LEAF_ORGAN, type BladeSpec, type FoliageWriter } from './foliageWriter';
import { createRng } from './random';

const LEAST_RIBS = 7;
const RIB_GAIN = 18;
const RIB_POWER = 0.7;
const SPACING = 0.72;
const TAU = Math.PI * 2;
const MOST_BLADES = 15_000;
const SPINES = 7;
const LEAST_LENGTH = 0.016;
const SLIMNESS = 0.035;
const LONG_HAIR = 0.1;

export const SIDES_PER_RIB = 4;
export const FLUTE_DEPTH = 0.2;

export const isCactus = (form: Pick<PlantForm, 'barkStyle' | 'woody'>) => form.barkStyle === 'ribbed' && form.woody === false;
export const ribCount = (trunkRadius: number) => Math.round(LEAST_RIBS + RIB_GAIN * trunkRadius ** RIB_POWER);
export const areoleGap = (trunkRadius: number) => (SPACING * TAU * trunkRadius) / ribCount(trunkRadius);

export interface Areoles {
  gap: number;
  sites: number[];
}

const STRIDE = 9;

export interface SpinePlan {
  blades: number;
  vertices: number;
  indices: number;
  write: (writer: FoliageWriter, seed: number) => void;
}

const straight = (t: number) => 1 - 0.85 * t;

export function planSpines({ sites }: Areoles, length: number, detail: number): SpinePlan {
  const count = sites.length / STRIDE;
  const spines = Math.max(2, Math.min(Math.round(SPINES * detail), Math.floor((MOST_BLADES * detail) / Math.max(1, count))));
  const stride = Math.max(1, Math.ceil((count * spines) / (MOST_BLADES * detail)));
  const kept = Math.ceil(count / stride);
  const blades = kept * spines;
  const long = Math.max(LEAST_LENGTH, length);
  const hair = Math.min(1, Math.max(0, length - LONG_HAIR) / LONG_HAIR);
  const rows = hair > 0 ? 3 : 1;

  return {
    blades,
    vertices: blades * bladeVertexCount(rows),
    indices: blades * bladeIndexCount(rows),
    write: (writer, seed) => {
      const rng = createRng(seed ^ 0x3c1b7);
      const spec = { organ: LEAF_ORGAN, cut: 0, rows, columns: 3, curl: 0, fold: 0, flutter: 0, outline: straight, rx: 0, ry: 0, rz: 0 } as unknown as BladeSpec;
      for (let site = 0; site < count; site += stride) {
        const [x, y, z, nx, ny, nz, flex, rule, limb] = sites.slice(site * STRIDE, site * STRIDE + STRIDE);
        const flatten = Math.hypot(nx, nz) || 1;
        const [ex, ez] = Math.abs(ny) > 0.95 ? [1, 0] : [-nz / flatten, nx / flatten];
        const [ux, uy, uz] = [ny * ez, nz * ex - nx * ez, -ny * ex];
        const turn = rng() * TAU;
        for (let spine = 0; spine < spines; spine++) {
          const central = spine === 0;
          const angle = turn + (TAU * spine) / Math.max(1, spines - 1);
          const splay = central ? 0.15 : 1.05 + 0.3 * rng();
          const [side, rise, out] = [Math.cos(angle) * Math.sin(splay), Math.sin(angle) * Math.sin(splay), Math.cos(splay)];
          [spec.ox, spec.oy, spec.oz] = [x, y, z];
          const [dx, dy, dz] = [nx * out + ex * side + ux * rise, ny * out + uy * rise, nz * out + ez * side + uz * rise];
          const span = Math.hypot(dx, dy, dz) || 1;
          [spec.dx, spec.dy, spec.dz] = [dx / span, dy / span, dz / span];
          [spec.ax, spec.ay, spec.az] = [spec.dx, spec.dy, spec.dz];
          const [sx, sy, sz] = [spec.dy * nz - spec.dz * ny + ex * 0.2, spec.dz * nx - spec.dx * nz, spec.dx * ny - spec.dy * nx + ez * 0.2];
          const across = Math.hypot(sx, sy, sz) || 1;
          [spec.sx, spec.sy, spec.sz] = [sx / across, sy / across, sz / across];
          spec.length = long * (central ? 1.15 : 0.6 + 0.35 * rng());
          spec.halfWidth = Math.max(0.0011, spec.length * SLIMNESS * (1 - 0.6 * hair));
          spec.droop = hair * 1.6;
          spec.flex = flex;
          spec.shade = 1;
          spec.rule = rule;
          spec.limb = limb;
          spec.phase = 0.05 + 0.1 * rng();
          writer.blade(spec);
        }
      }
    },
  };
}
