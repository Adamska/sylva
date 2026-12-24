import { BUNCH_SHAPES, isFruit, type BunchShape, type OrganShape } from '@/types/botany';
import { planBunch } from './bunchBuilder';
import { planCorollas } from './corollaBuilder';
import { FLOWER_PROFILES, type FlowerProfile } from './flowerProfiles';
import { cutOf, STALK_CUT, whole as uncut } from './petalKit';
import { bladeIndexCount, bladeVertexCount, HEART_ORGAN, HINGE_SHARE, STAMEN_ORGAN, type BladeSpec, type FoliageWriter } from './foliageWriter';
import { planFruits } from './fruitBuilder';
import { planPlume } from './plumeBuilder';
import { orbIndexCount, orbVertexCount, writeOrb, type OrbSpec } from './orbWriter';
import type { Rng } from './random';

export interface OrganFrame {
  hx: number;
  hy: number;
  hz: number;
  lx: number;
  ly: number;
  lz: number;
  ux: number;
  uy: number;
  uz: number;
}

export type OrganScratch = BladeSpec & OrbSpec;

export interface OrganPlan {
  clearance: number;
  blades: number;
  vertices: number;
  indices: number;
  write: (writer: FoliageWriter, spec: OrganScratch, frame: OrganFrame, node: number, size: number, widen: number, rng: Rng) => void;
}

const GOLDEN_ANGLE = 2.39996323;
const DEG_TO_RAD = Math.PI / 180;
const WIDE_HEART = 0.4;
const MIN_CUT_ASPECT = 0.1;
const SPUR_FLOWERS = 3;
export const SPUR_SHARE = 0.46;
const PEDICEL = 0.62;
const PEDICEL_WIDTH = 0.012;
const single = { flowers: 1, petal: 1, pedicel: 0 };
const spur = { flowers: SPUR_FLOWERS, petal: SPUR_SHARE, pedicel: PEDICEL };

function planFlowers(profile: FlowerProfile, detail: number, solid: boolean, bunch: typeof single): OrganPlan {
  const cuts = profile.whorls.map((whorl) => (solid || whorl.aspect < MIN_CUT_ASPECT ? 0 : cutOf(whorl.outline, whorl.wavy)));
  const rows = profile.whorls.map((whorl) => Math.max(1, Math.round(whorl.rows * detail * (bunch.flowers > 1 ? 0.5 : 1))));
  const wide = profile.core >= WIDE_HEART;
  const segments = Math.max(5, Math.round((wide ? 16 : 8) * detail));
  const rings = wide ? 4 : 3;
  const tiltCos = Math.cos(profile.tiltDeg * DEG_TO_RAD);
  const tiltSin = Math.sin(profile.tiltDeg * DEG_TO_RAD);
  const hasHeart = profile.core > 0;
  const stalks = bunch.pedicel > 0 && detail > 0.5 ? 1 : 0;
  const { flowers, petal: share } = bunch;

  const writeFlower = (writer: FoliageWriter, spec: OrganScratch, frame: OrganFrame, roll: number, whole: number, widen: number, rng: Rng) => {
    const size = whole * share;
    let ax = frame.hx * tiltCos + (frame.lx * Math.cos(roll) + frame.ux * Math.sin(roll)) * tiltSin;
    let ay = frame.hy * tiltCos + (frame.ly * Math.cos(roll) + frame.uy * Math.sin(roll)) * tiltSin + profile.lift;
    let az = frame.hz * tiltCos + (frame.lz * Math.cos(roll) + frame.uz * Math.sin(roll)) * tiltSin;
    const axisLength = Math.hypot(ax, ay, az) || 1;
    ax /= axisLength;
    ay /= axisLength;
    az /= axisLength;

    const leftAlong = frame.lx * ax + frame.ly * ay + frame.lz * az;
    const useUp = Math.abs(leftAlong) > 0.9;
    const along = useUp ? frame.ux * ax + frame.uy * ay + frame.uz * az : leftAlong;
    let px = (useUp ? frame.ux : frame.lx) - ax * along;
    let py = (useUp ? frame.uy : frame.ly) - ay * along;
    let pz = (useUp ? frame.uz : frame.lz) - az * along;
    const sideLength = Math.hypot(px, py, pz) || 1;
    px /= sideLength;
    py /= sideLength;
    pz /= sideLength;
    const qx = ay * pz - az * py;
    const qy = az * px - ax * pz;
    const qz = ax * py - ay * px;

    spec.ax = ax;
    spec.ay = ay;
    spec.az = az;
    spec.phase = rng();
    spec.droop = 0;
    spec.flutter = profile.flutter;
    const stalk = bunch.pedicel > 0 ? bunch.pedicel * whole * (0.75 + 0.5 * rng()) : 0;
    const start = rng() * Math.PI * 2;
    const vary = () => 1 + profile.scatter * (rng() * 2 - 1);

    profile.whorls.forEach((whorl, index) => {
      spec.organ = whorl.tone;
      spec.rows = rows[index];
      spec.columns = whorl.columns;
      spec.fold = whorl.fold;
      spec.curl = whorl.curlDeg * DEG_TO_RAD;
      spec.cut = cuts[index];
      spec.outline = cuts[index] ? uncut : whorl.outline;
      const turn = whorl.turnDeg === null ? (Math.PI * index) / whorl.count : whorl.turnDeg * DEG_TO_RAD;
      for (let petal = 0; petal < whorl.count; petal++) {
        const angle = start + turn + (Math.PI * 2 * petal) / whorl.count;
        const splay = whorl.splayDeg * DEG_TO_RAD * vary();
        const radialX = px * Math.cos(angle) + qx * Math.sin(angle);
        const radialY = py * Math.cos(angle) + qy * Math.sin(angle);
        const radialZ = pz * Math.cos(angle) + qz * Math.sin(angle);
        spec.sx = ay * radialZ - az * radialY;
        spec.sy = az * radialX - ax * radialZ;
        spec.sz = ax * radialY - ay * radialX;
        spec.dx = ax * Math.cos(splay) + radialX * Math.sin(splay);
        spec.dy = ay * Math.cos(splay) + radialY * Math.sin(splay);
        spec.dz = az * Math.cos(splay) + radialZ * Math.sin(splay);
        spec.rx = radialX * whorl.inset * size + ax * stalk;
        spec.ry = radialY * whorl.inset * size + ay * stalk;
        spec.rz = radialZ * whorl.inset * size + az * stalk;
        spec.curl = whorl.curlDeg * DEG_TO_RAD * vary();
        spec.length = size * whorl.length * vary();
        spec.halfWidth = spec.length * whorl.aspect * 0.5 * widen;
        writer.blade(spec);
      }
    });

    if (stalks) {
      spec.organ = STAMEN_ORGAN;
      spec.cut = STALK_CUT;
      spec.fold = spec.curl = spec.rx = spec.ry = spec.rz = 0;
      spec.rows = 1;
      spec.columns = 3;
      spec.outline = uncut;
      [spec.dx, spec.dy, spec.dz, spec.sx, spec.sy, spec.sz] = [ax, ay, az, px, py, pz];
      spec.length = stalk;
      spec.halfWidth = whole * PEDICEL_WIDTH;
      writer.blade(spec);
    }

    if (!hasHeart) return;
    const seat = profile.dome > 1 ? profile.core * size * profile.dome * 0.9 : 0;
    spec.organ = HEART_ORGAN;
    spec.cut = 0;
    spec.radius = profile.core * size;
    spec.squash = profile.dome;
    spec.cx = spec.ox + ax * (seat + stalk);
    spec.cy = spec.oy + ay * (seat + stalk);
    spec.cz = spec.oz + az * (seat + stalk);
    [spec.nx, spec.ny, spec.nz] = [ax, ay, az];
    spec.segments = segments;
    spec.rings = rings;
    spec.sway = profile.flutter * HINGE_SHARE;
    writeOrb(writer, spec);
  };

  return {
    clearance: profile.clearance,
    blades: flowers * profile.whorls.reduce((total, whorl) => total + whorl.count, stalks),
    vertices: flowers * profile.whorls.reduce((total, whorl, index) => total + whorl.count * bladeVertexCount(rows[index], whorl.columns), (hasHeart ? orbVertexCount(segments, rings) : 0) + stalks * bladeVertexCount(1)),
    indices: flowers * profile.whorls.reduce((total, whorl, index) => total + whorl.count * bladeIndexCount(rows[index], whorl.columns), (hasHeart ? orbIndexCount(segments, rings) : 0) + stalks * bladeIndexCount(1)),
    write: (writer, spec, frame, node, whole, widen, rng) => {
      for (let flower = 0; flower < flowers; flower++) writeFlower(writer, spec, frame, GOLDEN_ANGLE * node + (Math.PI * 2 * flower) / flowers + (flowers > 1 ? rng() * 0.8 : 0), whole, widen, rng);
    },
  };
}

const isBunch = (shape: OrganShape): shape is BunchShape => (BUNCH_SHAPES as readonly string[]).includes(shape);

export function planOrgans(shape: OrganShape, detail: number, solid: boolean, woody: boolean, tiny = false, size = 0): OrganPlan {
  if (shape === 'plume') return planPlume(detail, solid, woody ? 1.7 : 1);
  if (shape === 'blossom' && tiny && !solid) return planCorollas(detail);
  if (isBunch(shape)) return planBunch(shape, detail, solid);
  return isFruit(shape) ? planFruits(shape, detail, size, !woody && shape === 'pod') : planFlowers(FLOWER_PROFILES[shape], detail, solid, woody && shape === 'blossom' ? spur : single);
}
