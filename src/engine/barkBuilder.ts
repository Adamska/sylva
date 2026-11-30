import type { BarkStyle, PlantForm } from '@/types/botany';
import type { LimbMetrics } from './limbMetrics';
import type { MeshData } from './meshData';
import type { Skeleton } from './turtle';

const MIN_SIDES = 3;
const MAX_SIDES = 16;
const FOOT_FLARE = 0.34;
const FOOT_REACH = 1.5;
const BUTTRESSES = 5;
const FLARED_BARK: ReadonlySet<BarkStyle> = new Set(['furrowed', 'plated', 'smooth', 'papery', 'banded', 'flaky', 'fibrous']);
const TAU = Math.PI * 2;
const GREEN_STEM_RADIUS = 0.05;
const WOODY_TRUNK_RADIUS = 0.12;
const basis = new Float64Array(6);

function resolveBasis(dx: number, dy: number, dz: number, rx: number, ry: number, rz: number): void {
  let along = rx * dx + ry * dy + rz * dz;
  let bx = rx - dx * along;
  let by = ry - dy * along;
  let bz = rz - dz * along;
  if (bx * bx + by * by + bz * bz < 1e-8) {
    const useY = Math.abs(dy) < 0.9;
    along = useY ? dy : dx;
    bx = (useY ? 0 : 1) - dx * along;
    by = (useY ? 1 : 0) - dy * along;
    bz = -dz * along;
  }
  const length = Math.hypot(bx, by, bz);
  bx /= length;
  by /= length;
  bz /= length;
  basis.set([bx, by, bz, dy * bz - dz * by, dz * bx - dx * bz, dx * by - dy * bx]);
}

export function buildBarkMesh(skeleton: Skeleton, limbs: LimbMetrics, form: Pick<PlantForm, 'trunkRadius' | 'barkStyle'>, detail: number): MeshData {
  const { trunkRadius } = form;
  const { segmentCount: count, starts, ends, frames, parents, segmentRules } = skeleton;
  const { startRadius, endRadius, startFlex, endFlex, startPath, endPath, continuation, continues } = limbs;
  const woodiness = Math.min(1, Math.max(0, (trunkRadius - GREEN_STEM_RADIUS) / (WOODY_TRUNK_RADIUS - GREEN_STEM_RADIUS)));
  const slender = Math.min(1, Math.max(0, (0.44 - trunkRadius) / 0.2));
  const flare = FLARED_BARK.has(form.barkStyle) ? FOOT_FLARE * woodiness * slender : 0;

  const sides = new Uint8Array(count);
  let vertexTotal = 0;
  let indexTotal = 0;
  for (let i = 0; i < count; i++) {
    const girth = Math.sqrt(Math.min(1, startRadius[i] / trunkRadius));
    const wanted = Math.round((3.4 + 12.6 * girth) * detail);
    sides[i] = continues[i] ? sides[parents[i]] : Math.min(MAX_SIDES, Math.max(MIN_SIDES, wanted));
    const ring = sides[i] + 1;
    const terminal = continuation[i] < 0;
    vertexTotal += (continues[i] ? ring : ring * 2) + (terminal ? 1 : 0);
    indexTotal += sides[i] * (terminal ? 9 : 6);
  }

  const positions = new Float32Array(vertexTotal * 3);
  const normals = new Float32Array(vertexTotal * 3);
  const uvs = new Float32Array(vertexTotal * 2);
  const branchFactor = new Float32Array(vertexTotal);
  const roughness = new Float32Array(vertexTotal);
  const rules = new Float32Array(vertexTotal);
  const indices = new Uint32Array(indexTotal);
  const directions = new Float32Array(count * 3);
  const references = new Float32Array(count * 3);
  const endRings = new Uint32Array(count);
  let vertex = 0;
  let cursor = 0;

  for (let i = 0; i < count; i++) {
    const o = i * 3;
    const length = Math.hypot(ends[o] - starts[o], ends[o + 1] - starts[o + 1], ends[o + 2] - starts[o + 2]) || 1;
    directions.set([(ends[o] - starts[o]) / length, (ends[o + 1] - starts[o + 1]) / length, (ends[o + 2] - starts[o + 2]) / length], o);
  }

  const writeRing = (segment: number, atEnd: boolean, dx: number, dy: number, dz: number): number => {
    const o = segment * 3;
    const center = atEnd ? ends : starts;
    const radius = atEnd ? endRadius[segment] : startRadius[segment];
    const flex = atEnd ? endFlex[segment] : startFlex[segment];
    const path = atEnd ? endPath[segment] : startPath[segment];
    const grain = Math.sqrt(Math.min(1, radius / trunkRadius)) * woodiness;
    const foot = flare * Math.exp(-path / (trunkRadius * FOOT_REACH));
    const first = vertex;
    resolveBasis(dx, dy, dz, references[o], references[o + 1], references[o + 2]);
    references.set([basis[0], basis[1], basis[2]], o);
    for (let s = 0; s <= sides[segment]; s++) {
      const angle = (s / sides[segment]) * TAU;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const nx = basis[0] * cos + basis[3] * sin;
      const ny = basis[1] * cos + basis[4] * sin;
      const nz = basis[2] * cos + basis[5] * sin;
      const v = vertex * 3;
      const reach = radius * (1 + foot * (1 + 0.4 * Math.cos(angle * BUTTRESSES + 1.3)));
      positions[v] = center[o] + nx * reach;
      positions[v + 1] = center[o + 1] + ny * reach;
      positions[v + 2] = center[o + 2] + nz * reach;
      normals[v] = nx;
      normals[v + 1] = ny;
      normals[v + 2] = nz;
      uvs[vertex * 2] = s / sides[segment];
      uvs[vertex * 2 + 1] = path;
      branchFactor[vertex] = flex;
      roughness[vertex] = grain;
      rules[vertex] = segmentRules[segment];
      vertex++;
    }
    return first;
  };

  for (let i = 0; i < count; i++) {
    const o = i * 3;
    const parent = parents[i];
    const next = continuation[i];
    const source = continues[i] ? references.subarray(parent * 3, parent * 3 + 3) : frames.subarray(o, o + 3);
    references.set(source, o);

    const startRing = continues[i] ? endRings[parent] : writeRing(i, false, directions[o], directions[o + 1], directions[o + 2]);
    let jx = directions[o];
    let jy = directions[o + 1];
    let jz = directions[o + 2];
    if (next >= 0) {
      jx += directions[next * 3];
      jy += directions[next * 3 + 1];
      jz += directions[next * 3 + 2];
      const joint = Math.hypot(jx, jy, jz);
      if (joint > 1e-4) {
        jx /= joint;
        jy /= joint;
        jz /= joint;
      } else {
        jx = directions[o];
        jy = directions[o + 1];
        jz = directions[o + 2];
      }
    }
    const endRing = writeRing(i, true, jx, jy, jz);
    endRings[i] = endRing;

    for (let s = 0; s < sides[i]; s++) {
      indices.set([startRing + s, startRing + s + 1, endRing + s, startRing + s + 1, endRing + s + 1, endRing + s], cursor);
      cursor += 6;
    }
    if (next < 0) {
      const bulge = endRadius[i] * 0.8;
      positions.set([ends[o] + jx * bulge, ends[o + 1] + jy * bulge, ends[o + 2] + jz * bulge], vertex * 3);
      normals.set([jx, jy, jz], vertex * 3);
      uvs.set([0.5, endPath[i] + bulge], vertex * 2);
      branchFactor[vertex] = endFlex[i];
      roughness[vertex] = roughness[endRing];
      rules[vertex] = segmentRules[i];
      for (let s = 0; s < sides[i]; s++) {
        indices.set([endRing + s, endRing + s + 1, vertex], cursor);
        cursor += 3;
      }
      vertex++;
    }
  }

  return {
    attributes: {
      position: { array: positions, itemSize: 3 },
      normal: { array: normals, itemSize: 3 },
      uv: { array: uvs, itemSize: 2 },
      aBranchFactor: { array: branchFactor, itemSize: 1 },
      aBarkRoughness: { array: roughness, itemSize: 1 },
      aRule: { array: rules, itemSize: 1 },
    },
    index: indices,
  };
}
