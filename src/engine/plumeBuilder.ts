import { bladeIndexCount, bladeVertexCount, HINGE_SHARE, INNER_ORGAN, PETAL_ORGAN } from './foliageWriter';
import type { OrganPlan } from './organBuilder';
import { orbIndexCount, orbVertexCount, writeOrb } from './orbWriter';
import { cutOf, rounded, whole } from './petalKit';

const GOLDEN_ANGLE = 2.39996323;
const FLORETS = 66;
const REACH = 2.1;
const FLORET_LENGTH = 0.27;
const RACHIS = 0.055;
const FLUTTER = 0.3;
const SEGMENTS = 5;
const RINGS = 4;

export function planPlume(detail: number, solid: boolean, fullness = 1): OrganPlan {
  const florets = Math.max(16, Math.round(FLORETS * detail));
  const bolder = Math.sqrt(FLORETS / florets);

  return {
    clearance: 0.1,
    blades: florets,
    vertices: florets * bladeVertexCount(1) + orbVertexCount(SEGMENTS, RINGS),
    indices: florets * bladeIndexCount(1) + orbIndexCount(SEGMENTS, RINGS),
    write: (writer, spec, { hx, hy, hz, lx, ly, lz, ux, uy, uz }, _node, size, widen, rng) => {
      const reach = REACH * size * (0.82 + 0.36 * rng());
      const start = rng() * Math.PI * 2;
      [spec.ax, spec.ay, spec.az] = [hx, hy, hz];
      spec.phase = rng();
      spec.droop = 0;
      spec.flutter = FLUTTER;
      spec.rows = 1;
      spec.columns = 3;
      spec.fold = 0.3;
      spec.cut = solid ? 0 : cutOf(rounded, false);
      spec.outline = solid ? rounded : whole;

      for (let floret = 0; floret < florets; floret++) {
        const along = (floret + 0.5) / florets;
        const open = 1 - along ** 1.7;
        const angle = start + GOLDEN_ANGLE * floret;
        const splay = (0.32 + 0.95 * open) * (0.85 + 0.3 * rng());
        const radialX = lx * Math.cos(angle) + ux * Math.sin(angle);
        const radialY = ly * Math.cos(angle) + uy * Math.sin(angle);
        const radialZ = lz * Math.cos(angle) + uz * Math.sin(angle);
        const [lift, lean] = [Math.cos(splay), Math.sin(splay)];
        const rise = reach * along * 0.96;
        const seat = size * RACHIS * 0.6;
        spec.organ = rng() < 0.04 + 0.5 * (1 - along) ** 4 ? INNER_ORGAN : PETAL_ORGAN;
        [spec.dx, spec.dy, spec.dz] = [hx * lift + radialX * lean, hy * lift + radialY * lean, hz * lift + radialZ * lean];
        [spec.sx, spec.sy, spec.sz] = [hy * radialZ - hz * radialY, hz * radialX - hx * radialZ, hx * radialY - hy * radialX];
        [spec.rx, spec.ry, spec.rz] = [hx * rise + radialX * seat, hy * rise + radialY * seat, hz * rise + radialZ * seat];
        spec.curl = -0.7 * open;
        spec.length = size * FLORET_LENGTH * fullness * (0.36 + 0.64 * Math.sqrt(open)) * Math.min(1, 0.62 + along * 4) * (0.8 + 0.4 * rng());
        spec.halfWidth = spec.length * 0.36 * bolder * widen;
        writer.blade(spec);
      }

      spec.organ = PETAL_ORGAN;
      spec.cut = 0;
      spec.squash = reach / (2 * size * RACHIS);
      spec.radius = size * RACHIS;
      [spec.nx, spec.ny, spec.nz] = [hx, hy, hz];
      [spec.cx, spec.cy, spec.cz] = [spec.ox + hx * reach * 0.5, spec.oy + hy * reach * 0.5, spec.oz + hz * reach * 0.5];
      spec.segments = SEGMENTS;
      spec.rings = RINGS;
      spec.sway = FLUTTER * HINGE_SHARE;
      writeOrb(writer, spec);
    },
  };
}
