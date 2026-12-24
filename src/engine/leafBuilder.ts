import { isFruit, isWoody, type LeafShape, type OrganShape, type PlantForm } from '@/types/botany';
import type { Canopy } from './canopy';
import { bladeIndexCount, bladeVertexCount, FoliageWriter, LEAF_ORGAN } from './foliageWriter';
import type { LimbMetrics } from './limbMetrics';
import type { MeshData } from './meshData';
import { measureLeafRoom } from './leafRoom';
import { SHAPED_LEAVES, sprigAspect, whole, type BladeProfile } from './leafShapes';
import { planOrgans, type OrganFrame, type OrganScratch } from './organBuilder';
import { createRng } from './random';
import type { SpinePlan } from './spineBuilder';
import { ORGAN_NODE, type Skeleton } from './turtle';

export const LEAF_PROFILES: Record<LeafShape, BladeProfile> = {
  lanceolate: { aspect: 0.17, cluster: 2, splayDeg: 52, droop: 1.5, fold: 0.22, rows: 4, flutter: 1, outline: (t) => Math.sin(Math.PI * t ** 0.8) ** 0.9 },
  needle: { aspect: 0.045, cluster: 7, splayDeg: 56, droop: 0.1, fold: 0, rows: 2, flutter: 0.35, outline: (t) => 1 - t ** 4 },
  sword: {
    aspect: 0.2,
    cluster: 1,
    splayDeg: 0,
    droop: 0.4,
    fold: 0.42,
    rows: 7,
    flutter: 0.04,
    outline: (t) => (0.72 + 0.28 * Math.sin(Math.PI * Math.min(1, t / 0.55))) * (1 - t ** 1.8) ** 0.9,
  },
  ovate: { aspect: 0.56, cluster: 2, splayDeg: 58, droop: 0.7, fold: 0.18, rows: 4, flutter: 0.9, outline: (t) => Math.sin(Math.PI * t ** 0.7) ** 0.75 },
  polyp: { aspect: 0.82, cluster: 4, splayDeg: 68, droop: -0.25, fold: 0.35, rows: 3, flutter: 0.5, outline: (t) => Math.sin(Math.PI * t ** 0.9) ** 0.5 },
  round: { aspect: 0.96, cluster: 2, splayDeg: 60, droop: 0.5, fold: 0.1, rows: 5, flutter: 1, outline: (t) => Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) },
  palmate: { aspect: 0.3, cluster: 5, splayDeg: 58, droop: 0.6, fold: 0.16, rows: 3, flutter: 0.8, fanDeg: 38, outline: (t) => Math.sin(Math.PI * t ** 0.6) ** 0.8 },
  ...SHAPED_LEAVES,
};

export const FOLIAGE_LIMITS = { maxBlades: 42_000, maxOrganVertices: 150_000 } as const;

const GOLDEN_ANGLE = 2.39996323;
const DEG_TO_RAD = Math.PI / 180;
const SPARSE_NODES = 240;
const CROWDING_ORGAN = 0.2;
const TINY_ORGAN = 0.1;
const FULL_ORGAN = 0.14;
const PROFUSE = 700;
const HANGING = 0.3;
const RISING = 0.9;
const ERECT: ReadonlySet<OrganShape> = new Set(['plume', 'corymb', 'spike', 'protea', 'globe', 'lotus', 'pitcher']);
const DISPLAY = 0.42;
const CARD_DISPLAY = 0.8;
const FINEST_ORGAN = 0.34;
const SPRIG = { cluster: 6, splayDeg: 58, droop: 0.4, fold: 0.1, rows: 1, flutter: 0.75 } as const;
const FACING_SKY: Partial<Record<LeafShape, number>> = { needle: 0, tuft: 0, sword: 0, palm: 0, linear: 0, pad: 0, fleshy: 0, fanpalm: 0, paddle: 0, frond: 0, spray: 0, lanceolate: 0.35 };
const SKYWARD = 0.75;

const FEATHER = { cluster: 4, splayDeg: 54, droop: 0.5, rows: 2 } as const;

const NEEDLED: ReadonlySet<LeafShape> = new Set(['spray', 'tuft', 'cypress']);
const OLD_WOOD = 0.3;
const CLOSE_BLADES = 700;
const POSED = { cluster: 1, splayDeg: 13 } as const;

type Foliage = Pick<PlantForm, 'leafShape' | 'sprig'> & Partial<Pick<PlantForm, 'woody' | 'stature' | 'leafSize' | 'posed'>>;
export const leafAspect = ({ leafShape, sprig }: Foliage) => (sprig && leafShape === 'palmate' ? 1 : LEAF_PROFILES[leafShape].aspect);

export function bladeProfile(form: Foliage): BladeProfile {
  if (form.leafShape === 'frond' && form.woody && form.stature && (form.leafSize ?? 1) < 0.6) return { ...LEAF_PROFILES.frond, ...FEATHER };
  const natural = LEAF_PROFILES[form.leafShape];
  if (form.posed && !form.sprig && natural.splayDeg > 0 && !natural.fanDeg) return { ...natural, ...POSED };
  if (form.posed && natural.fanDeg) return { ...natural, splayDeg: POSED.splayDeg };
  return form.sprig ? { ...SPRIG, aspect: sprigAspect(form.sprig, leafAspect(form)), outline: whole } : natural;
}

export interface FoliageBuild {
  mesh: MeshData;
  blades: number;
  truncated: boolean;
}

export function buildFoliageMesh(skeleton: Skeleton, limbs: LimbMetrics, form: PlantForm, seed: number, detail: number, canopy: Canopy, owner: Int16Array, solid: boolean, spines?: SpinePlan): FoliageBuild {
  const { leafCount, leafOrigins, leafHeadings, leafNormals, leafScales, leafSegments, leafRules, leafKinds } = skeleton;
  const rng = createRng(seed ^ 0x51ed270b);
  const leaf = bladeProfile(form);
  const skyward = form.sprig ? SKYWARD : (FACING_SKY[form.leafShape] ?? SKYWARD);
  const fine = form.stature && form.woody ? Math.min(1, Math.max(FINEST_ORGAN, form.organSize / FULL_ORGAN)) : 1;

  let organNodes = 0;
  for (let node = 0; node < leafCount; node++) if (leafKinds[node] === ORGAN_NODE) organNodes++;
  const tiny = form.stature !== undefined && isWoody(form) && (form.organSize < TINY_ORGAN || organNodes > PROFUSE);
  const organs = planOrgans(form.organShape, detail * (tiny && form.organShape === 'blossom' ? 1 : fine), solid, isWoody(form), tiny, form.organSize);

  const leafNodes = leafCount - organNodes;
  const thin = (count: number) => Math.max(1, Math.min(Math.round(1 / detail), Math.floor(count / SPARSE_NODES)));
  const leafStride = thin(leafNodes);
  const organThin = thin(organNodes);
  const bladeStride = Math.max(organThin, Math.ceil((organNodes * organs.blades) / (FOLIAGE_LIMITS.maxBlades * (tiny ? 0.7 : 0.5))));
  const organStride = Math.max(bladeStride, Math.ceil((organNodes * organs.vertices) / FOLIAGE_LIMITS.maxOrganVertices));
  const keptLeaves = Math.ceil(leafNodes / leafStride);
  const keptOrgans = Math.ceil(organNodes / organStride);
  const organBlades = keptOrgans * organs.blades;
  const cluster = Math.max(1, Math.min(leaf.cluster, Math.floor((FOLIAGE_LIMITS.maxBlades - organBlades) / Math.max(1, keptLeaves))));
  const leafBlades = keptLeaves * cluster;
  const close = form.posed && leafBlades < CLOSE_BLADES;
  const leafRows = Math.max(1, Math.round(leaf.rows * detail * (close ? 2 : 1)));
  const leafColumns = close && detail === 1 ? 5 : 3;
  const leafWiden = Math.sqrt(leafStride);
  const organWiden = Math.sqrt(organThin);

  const writer = new FoliageWriter(
    leafBlades * bladeVertexCount(leafRows, leafColumns) + keptOrgans * organs.vertices + (spines?.vertices ?? 0),
    leafBlades * bladeIndexCount(leafRows, leafColumns) + keptOrgans * organs.indices + (spines?.indices ?? 0),
  );

  const carded = form.sprig !== undefined || (leaf.cluster > 1 && form.leafShape === 'frond');
  const room = measureLeafRoom(skeleton, (carded && form.organSize < CROWDING_ORGAN) || form.stature ? 0 : organs.clearance * form.organSize, form.leafSize * 1.25);
  const bushy = isWoody(form) || !form.posed;
  const display = form.stature && bushy && !tiny && form.leafSize > form.organSize * 0.4 ? Math.min(form.leafSize, 0.3) * (form.sprig ? CARD_DISPLAY : DISPLAY) : 0;
  const erect = !form.pendent && form.stature !== undefined && (bushy || form.organShape === 'pitcher') && ERECT.has(form.organShape);
  const fan = (leaf.fanDeg ?? 0) * DEG_TO_RAD;
  const spec = { outline: leaf.outline } as OrganScratch;
  const frame = {} as OrganFrame;
  const needled = form.stature !== undefined && form.woody && NEEDLED.has(form.leafShape);
  const flat = leaf.splayDeg === 0;
  let leafSeen = 0;
  let organSeen = 0;
  let [stemX, stemY, stemZ, sideX, sideY, sideZ] = [0, 1, 0, 1, 0, 0];

  const turnSkyward = (share: number, lean: number) => {
    const level = Math.hypot(stemX, stemZ);
    if (level < 0.2) return;
    const [fx, fy, fz] = [stemZ / level + lean * 0.5 * stemY * (stemX / level), -lean * 0.5 * level, -stemX / level + lean * 0.5 * stemY * (stemZ / level)];
    if (fx * sideX + fy * sideY + fz * sideZ < 0) [sideX, sideY, sideZ] = [-sideX, -sideY, -sideZ];
    const weight = share * Math.min(1, level * 1.6);
    const [tx, ty, tz] = [sideX + (fx - sideX) * weight, sideY + (fy - sideY) * weight, sideZ + (fz - sideZ) * weight];
    const along = tx * stemX + ty * stemY + tz * stemZ;
    const [px, py, pz] = [tx - stemX * along, ty - stemY * along, tz - stemZ * along];
    const span = Math.hypot(px, py, pz) || 1;
    [sideX, sideY, sideZ] = [px / span, py / span, pz / span];
  };

  for (let node = 0; node < leafCount; node++) {
    const isOrgan = leafKinds[node] === ORGAN_NODE;
    if ((isOrgan ? organSeen++ % organStride : leafSeen++ % leafStride) !== 0) continue;
    const o = node * 3;
    const settled = isOrgan && (form.pendent || erect);
    const hang = settled ? (erect ? RISING : HANGING) : 1;
    const down = leafHeadings[o + 1] * hang + (settled ? (erect ? 1 : -1) : 0);
    const pull = Math.hypot(leafHeadings[o] * hang, down, leafHeadings[o + 2] * hang) || 1;
    const hx = (frame.hx = (leafHeadings[o] * hang) / pull);
    const hy = (frame.hy = down / pull);
    const hz = (frame.hz = (leafHeadings[o + 2] * hang) / pull);
    const lean = hang < 1 ? hx * leafNormals[o] + hy * leafNormals[o + 1] + hz * leafNormals[o + 2] : 0;
    const square = Math.sqrt(Math.max(0.02, 1 - lean * lean));
    const ux = (frame.ux = (leafNormals[o] - hx * lean) / square);
    const uy = (frame.uy = (leafNormals[o + 1] - hy * lean) / square);
    const uz = (frame.uz = (leafNormals[o + 2] - hz * lean) / square);
    const lx = (frame.lx = uy * hz - uz * hy);
    const ly = (frame.ly = uz * hx - ux * hz);
    const lz = (frame.lz = ux * hy - uy * hx);

    const clear = isOrgan ? display : 0;
    const level = clear > 0 ? Math.hypot(leafOrigins[o], leafOrigins[o + 2]) || 1 : 1;
    spec.ox = leafOrigins[o] * (1 + clear / level);
    spec.oy = leafOrigins[o + 1] + clear * (isFruit(form.organShape) || form.pendent ? -0.5 : 0.7);
    spec.oz = leafOrigins[o + 2] * (1 + clear / level);
    spec.flex = leafSegments[node] >= 0 ? limbs.endFlex[leafSegments[node]] : 0.08;
    spec.shade = canopy.skyAt(spec.ox, spec.oy, spec.oz);
    spec.rule = leafRules[node];
    spec.limb = leafSegments[node] >= 0 ? owner[leafSegments[node]] : 0;
    spec.cut = 0;
    if (isOrgan) {
      organs.write(writer, spec, frame, node, form.organSize * leafScales[node], organWiden, rng);
      continue;
    }

    if (needled && leafSegments[node] >= 0 && limbs.endRadius[leafSegments[node]] > form.trunkRadius * OLD_WOOD) continue;
    const offset = GOLDEN_ANGLE * node * cluster;
    spec.organ = LEAF_ORGAN;
    spec.rows = leafRows;
    spec.columns = leafColumns;
    spec.droop = leaf.droop;
    spec.curl = 0;
    spec.fold = leaf.fold;
    spec.flutter = leaf.flutter;
    spec.outline = leaf.outline;
    spec.rx = spec.ry = spec.rz = 0;

    const reach = room ? room[node] : Infinity;
    for (let blade = 0; blade < cluster; blade++) {
      const spoke = fan * (blade - (cluster - 1) / 2);
      if (fan === 0 || blade === 0) {
        const roll = offset + GOLDEN_ANGLE * blade + rng() * 0.6;
        const splay = leaf.splayDeg * DEG_TO_RAD * (0.7 + 0.6 * rng());
        const radialX = lx * Math.cos(roll) + ux * Math.sin(roll);
        const radialY = ly * Math.cos(roll) + uy * Math.sin(roll);
        const radialZ = lz * Math.cos(roll) + uz * Math.sin(roll);
        const sx = flat ? lx : hy * radialZ - hz * radialY;
        const sy = flat ? ly : hz * radialX - hx * radialZ;
        const sz = flat ? lz : hx * radialY - hy * radialX;
        const sideLength = Math.hypot(sx, sy, sz) || 1;
        [stemX, stemY, stemZ] = [hx * Math.cos(splay) + radialX * Math.sin(splay), hy * Math.cos(splay) + radialY * Math.sin(splay), hz * Math.cos(splay) + radialZ * Math.sin(splay)];
        const face = flat && blade % 2 === 1 ? -1 : 1;
        [sideX, sideY, sideZ] = [(sx / sideLength) * face, (sy / sideLength) * face, (sz / sideLength) * face];
        if (skyward > 0) turnSkyward(skyward * (0.6 + 0.4 * rng()), rng() - 0.5);
      }
      spec.ax = spec.dx = stemX * Math.cos(spoke) + sideX * Math.sin(spoke);
      spec.ay = spec.dy = stemY * Math.cos(spoke) + sideY * Math.sin(spoke);
      spec.az = spec.dz = stemZ * Math.cos(spoke) + sideZ * Math.sin(spoke);
      spec.sx = sideX * Math.cos(spoke) - stemX * Math.sin(spoke);
      spec.sy = sideY * Math.cos(spoke) - stemY * Math.sin(spoke);
      spec.sz = sideZ * Math.cos(spoke) - stemZ * Math.sin(spoke);
      spec.length = Math.min(reach, form.leafSize * leafScales[node] * (0.78 + 0.44 * rng()) * (1 - 0.22 * Math.abs(spoke)));
      spec.halfWidth = spec.length * leaf.aspect * 0.5 * leafWiden;
      spec.phase = rng();
      writer.blade(spec);
    }
  }

  spines?.write(writer, seed);
  return { mesh: writer.toMesh(), blades: leafBlades + organBlades + (spines?.blades ?? 0), truncated: cluster < leaf.cluster };
}
