import type { FruitShape } from '@/types/botany';
import { FRUIT_ORGAN } from './foliageWriter';
import type { OrganPlan } from './organBuilder';
import { orbIndexCount, orbVertexCount, writeOrb } from './orbWriter';

interface FruitProfile {
  squash: number;
  upright: boolean;
  count: number;
  segments: number;
  rings: number;
  sway: number;
}

const GOLDEN_ANGLE = 2.39996323;

export const FRUIT_PROFILES: Record<FruitShape, FruitProfile> = {
  berry: { squash: 1, upright: false, count: 1, segments: 7, rings: 5, sway: 0.5 },
  cone: { squash: 1.6, upright: false, count: 1, segments: 10, rings: 6, sway: 0.25 },
  pod: { squash: 5.5, upright: false, count: 1, segments: 6, rings: 6, sway: 0.6 },
  spike: { squash: 4.6, upright: true, count: 1, segments: 7, rings: 6, sway: 0.2 },
  cluster: { squash: 1, upright: false, count: 11, segments: 6, rings: 3, sway: 0.5 },
  egg: { squash: 1.45, upright: false, count: 1, segments: 8, rings: 6, sway: 0.45 },
};

export function planFruits(shape: FruitShape, detail: number, size = 0, erect = false): OrganPlan {
  const large = Math.min(1, Math.max(0, (size - 0.12) / 0.3));
  const base = FRUIT_PROFILES[shape];
  const profile = { ...base, rings: Math.round(base.rings * (1 + large)) };
  const segments = Math.max(5, Math.round(base.segments * (1 + large * 1.3) * Math.sqrt(detail)));
  const count = Math.max(1, Math.round(profile.count * detail));
  const bunch = profile.count > 1;

  return {
    clearance: 0,
    blades: count,
    vertices: count * orbVertexCount(segments, profile.rings),
    indices: count * orbIndexCount(segments, profile.rings),
    write: (writer, spec, frame, _node, size, widen, rng) => {
      const girth = (size * (bunch ? 0.17 : 0.5) * (0.8 + 0.4 * rng()) * widen) / Math.sqrt(profile.squash);
      const half = girth * profile.squash;
      const upright = profile.upright || (erect && frame.hy > 0.15);
      const leanX = upright ? frame.hx : (rng() - 0.5) * 0.5;
      const leanZ = upright ? frame.hz : (rng() - 0.5) * 0.5;
      const leanY = upright ? frame.hy : 1;
      const lean = Math.hypot(leanX, leanY, leanZ) || 1;
      const sign = upright ? 1 : -1;
      spec.phase = rng();
      spec.organ = FRUIT_ORGAN;
      spec.wrap = true;
      spec.squash = profile.squash;
      spec.segments = segments;
      spec.rings = profile.rings;
      spec.sway = profile.sway;
      [spec.nx, spec.ny, spec.nz] = [leanX / lean, leanY / lean, leanZ / lean];
      [spec.ax, spec.ay, spec.az] = [spec.nx * sign, spec.ny * sign, spec.nz * sign];

      for (let fruit = 0; fruit < count; fruit++) {
        const along = bunch ? fruit / Math.max(1, count - 1) : 0;
        const ring = bunch ? girth * 2.1 * (1 - along) ** 0.7 : 0;
        const angle = GOLDEN_ANGLE * fruit + spec.phase * 6;
        const drop = half * 1.12 + (bunch ? along * girth * count * 0.44 : 0);
        spec.radius = girth * (bunch ? 0.85 + 0.3 * rng() : 1);
        spec.cx = spec.ox + spec.nx * drop * sign + Math.cos(angle) * ring;
        spec.cy = spec.oy + spec.ny * drop * sign;
        spec.cz = spec.oz + spec.nz * drop * sign + Math.sin(angle) * ring;
        writeOrb(writer, spec);
      }
      spec.wrap = false;
    },
  };
}
