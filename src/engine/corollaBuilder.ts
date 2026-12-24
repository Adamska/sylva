import { bladeIndexCount, bladeVertexCount, PETAL_ORGAN } from './foliageWriter';
import type { OrganPlan } from './organBuilder';
import { corollaCut, whole } from './petalKit';

const FLOWERS = 6;
const PETALS = 5;
const SPAN = 0.82;
const PEDICEL = 0.62;
const FLUTTER = 0.5;
const GOLDEN_ANGLE = 2.39996323;

export function planCorollas(detail: number): OrganPlan {
  const flowers = Math.max(2, Math.round(FLOWERS * detail));
  const bolder = Math.sqrt(FLOWERS / flowers);

  return {
    clearance: 0,
    blades: flowers,
    vertices: flowers * bladeVertexCount(1),
    indices: flowers * bladeIndexCount(1),
    write: (writer, spec, { hx, hy, hz, lx, ly, lz, ux, uy, uz }, _node, size, widen, rng) => {
      const start = rng() * Math.PI * 2;
      spec.organ = PETAL_ORGAN;
      spec.cut = corollaCut(PETALS);
      spec.outline = whole;
      spec.rows = 1;
      spec.columns = 3;
      spec.droop = spec.curl = 0;
      spec.flutter = FLUTTER;
      for (let flower = 0; flower < flowers; flower++) {
        const angle = start + GOLDEN_ANGLE * flower;
        const tilt = 0.35 + 1.15 * Math.sqrt((flower + 0.5) / flowers) + (rng() - 0.5) * 0.4;
        const [lift, lean] = [Math.cos(tilt), Math.sin(tilt)];
        const radialX = lx * Math.cos(angle) + ux * Math.sin(angle);
        const radialY = ly * Math.cos(angle) + uy * Math.sin(angle);
        const radialZ = lz * Math.cos(angle) + uz * Math.sin(angle);
        const [ax, ay, az] = [hx * lift + radialX * lean, hy * lift + radialY * lean, hz * lift + radialZ * lean];
        [spec.ax, spec.ay, spec.az] = [ax, ay, az];
        [spec.dx, spec.dy, spec.dz] = [radialX * lift - hx * lean, radialY * lift - hy * lean, radialZ * lift - hz * lean];
        [spec.sx, spec.sy, spec.sz] = [ay * spec.dz - az * spec.dy, az * spec.dx - ax * spec.dz, ax * spec.dy - ay * spec.dx];
        const stalk = size * PEDICEL * (0.7 + 0.6 * rng());
        const length = size * SPAN * bolder * (0.85 + 0.3 * rng());
        [spec.rx, spec.ry, spec.rz] = [ax * stalk - spec.dx * length * 0.5, ay * stalk - spec.dy * length * 0.5, az * stalk - spec.dz * length * 0.5];
        spec.phase = rng();
        spec.fold = 0.42;
        spec.length = length;
        spec.halfWidth = length * 0.5 * widen;
        writer.blade(spec);
      }
    },
  };
}
