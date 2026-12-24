import type { BunchShape } from '@/types/botany';
import { bladeIndexCount, bladeVertexCount, HINGE_SHARE, INNER_ORGAN, PETAL_ORGAN } from './foliageWriter';
import type { OrganPlan } from './organBuilder';
import { orbIndexCount, orbVertexCount, writeOrb } from './orbWriter';
import { corollaCut, rounded, whole } from './petalKit';

interface BunchProfile {
  florets: number;
  reach: number;
  squash: number;
  from: number;
  length: number;
  aspect: number;
  splay: number;
  droop: number;
  rows: number;
  core: number;
}

const GOLDEN_ANGLE = 2.39996323;
const SEGMENTS = 6;
const RINGS = 4;
const FLORET_PETALS = 5;
const FLUTTER = 0.35;

const PROFILES: Record<BunchShape, BunchProfile> = {
  globe: { florets: 72, reach: 0.4, squash: 0.94, from: -0.72, length: 0.2, aspect: 1, splay: 0, droop: 0, rows: 1, core: 0.3 },
  corymb: { florets: 58, reach: 0.44, squash: 0.36, from: 0.06, length: 0.16, aspect: 1, splay: 0, droop: 0, rows: 1, core: 0.2 },
  tassel: { florets: 54, reach: 0.98, squash: 1, from: 0, length: 0.4, aspect: 0.05, splay: 0.5, droop: 1.5, rows: 4, core: 0 },
};

export function planBunch(shape: BunchShape, detail: number, solid: boolean): OrganPlan {
  const profile = PROFILES[shape];
  const florets = Math.max(14, Math.round(profile.florets * detail));
  const bolder = Math.sqrt(profile.florets / florets);
  const rows = Math.max(1, Math.round(profile.rows * detail));
  const cored = profile.core > 0;
  const strand = shape === 'tassel';

  return {
    clearance: strand ? 0.05 : 0.4,
    blades: florets,
    vertices: florets * bladeVertexCount(rows) + (cored ? orbVertexCount(SEGMENTS, RINGS) : 0),
    indices: florets * bladeIndexCount(rows) + (cored ? orbIndexCount(SEGMENTS, RINGS) : 0),
    write: (writer, spec, { hx, hy, hz, lx, ly, lz, ux, uy, uz }, _node, size, widen, rng) => {
      const start = rng() * Math.PI * 2;
      [spec.ax, spec.ay, spec.az] = [hx, hy, hz];
      spec.phase = rng();
      spec.flutter = strand ? 0.8 : FLUTTER;
      spec.rows = rows;
      spec.columns = 3;
      spec.fold = strand ? 0 : 0.25;
      spec.cut = solid || strand ? 0 : corollaCut(FLORET_PETALS);
      spec.outline = strand ? whole : solid ? rounded : whole;
      spec.droop = profile.droop;

      for (let floret = 0; floret < florets; floret++) {
        const along = (floret + 0.5) / florets;
        const angle = start + GOLDEN_ANGLE * floret;
        const radialX = lx * Math.cos(angle) + ux * Math.sin(angle);
        const radialY = ly * Math.cos(angle) + uy * Math.sin(angle);
        const radialZ = lz * Math.cos(angle) + uz * Math.sin(angle);
        const rise = strand ? 0 : 1 - (1 - profile.from) * along;
        const wide = strand ? 0 : Math.sqrt(Math.max(0, 1 - rise * rise));
        const splay = strand ? profile.splay * (0.4 + 0.6 * (1 - along)) * (0.8 + 0.4 * rng()) : Math.atan2(wide, rise * profile.squash + 0.02) + (rng() - 0.5) * 0.35;
        const [lift, lean] = [Math.cos(splay), Math.sin(splay)];
        const height = strand ? size * 0.62 * along : size * profile.reach * (rise * profile.squash + profile.squash * 0.9);
        const seat = strand ? 0 : size * profile.reach * wide;
        const length = size * profile.length * (0.8 + 0.4 * rng()) * (strand ? 1 - 0.45 * along : 1);
        spec.organ = !strand && rng() < 0.12 ? INNER_ORGAN : PETAL_ORGAN;
        const facing = strand ? 0 : 1;
        [spec.dx, spec.dy, spec.dz] = facing
          ? [radialX * lift - hx * lean, radialY * lift - hy * lean, radialZ * lift - hz * lean]
          : [hx * lift + radialX * lean, hy * lift + radialY * lean, hz * lift + radialZ * lean];
        [spec.sx, spec.sy, spec.sz] = [hy * radialZ - hz * radialY, hz * radialX - hx * radialZ, hx * radialY - hy * radialX];
        [spec.rx, spec.ry, spec.rz] = [
          hx * height + radialX * seat - spec.dx * length * 0.5 * facing,
          hy * height + radialY * seat - spec.dy * length * 0.5 * facing,
          hz * height + radialZ * seat - spec.dz * length * 0.5 * facing,
        ];
        spec.curl = 0;
        spec.length = length;
        spec.halfWidth = Math.max(length * profile.aspect * 0.5, strand ? size * 0.006 : 0) * bolder * widen;
        writer.blade(spec);
      }
      spec.droop = 0;
      if (!cored) return;

      const middle = size * profile.reach * profile.squash * 0.85;
      spec.organ = PETAL_ORGAN;
      spec.cut = 0;
      spec.radius = size * profile.core;
      spec.squash = profile.squash * (shape === 'corymb' ? 0.7 : 1);
      [spec.nx, spec.ny, spec.nz] = [hx, hy, hz];
      [spec.cx, spec.cy, spec.cz] = [spec.ox + hx * middle, spec.oy + hy * middle, spec.oz + hz * middle];
      spec.segments = SEGMENTS;
      spec.rings = RINGS;
      spec.sway = FLUTTER * HINGE_SHARE;
      writeOrb(writer, spec);
    },
  };
}
