import type { Canopy } from './canopy';
import type { MeshData } from './meshData';
import { FLUTE_DEPTH, SIDES_PER_RIB, type Areoles } from './spineBuilder';

export const BUTTRESSES = 5;
export const BUTTRESS_PHASE = 1.3;
const TAU = Math.PI * 2;

export const basis = new Float64Array(6);

export function resolveBasis(dx: number, dy: number, dz: number, rx: number, ry: number, rz: number): void {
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

export interface RingSpec {
  cx: number;
  cy: number;
  cz: number;
  dx: number;
  dy: number;
  dz: number;
  radius: number;
  sides: number;
  flex: number;
  path: number;
  grain: number;
  rule: number;
  limb: number;
  foot: number;
  lump: number;
  twist: number;
  ribs: number;
}

export class BarkWriter {
  private readonly positions: Float32Array;
  private readonly normals: Float32Array;
  private readonly uvs: Float32Array;
  private readonly branchFactor: Float32Array;
  private readonly roughness: Float32Array;
  private readonly rules: Float32Array;
  private readonly limbs: Float32Array;
  private readonly shade: Float32Array;
  private readonly indices: Uint32Array;
  private vertex = 0;
  private cursor = 0;

  constructor(
    vertexTotal: number,
    indexTotal: number,
    private readonly canopy: Canopy,
  ) {
    this.positions = new Float32Array(vertexTotal * 3);
    this.normals = new Float32Array(vertexTotal * 3);
    this.uvs = new Float32Array(vertexTotal * 2);
    this.branchFactor = new Float32Array(vertexTotal);
    this.roughness = new Float32Array(vertexTotal);
    this.rules = new Float32Array(vertexTotal);
    this.limbs = new Float32Array(vertexTotal);
    this.shade = new Float32Array(vertexTotal);
    this.indices = new Uint32Array(indexTotal);
  }

  ring(spec: RingSpec, reference: Float32Array, offset: number): number {
    const first = this.vertex;
    resolveBasis(spec.dx, spec.dy, spec.dz, reference[offset], reference[offset + 1], reference[offset + 2]);
    reference[offset] = basis[0];
    reference[offset + 1] = basis[1];
    reference[offset + 2] = basis[2];
    for (let side = 0; side <= spec.sides; side++) {
      const angle = (side / spec.sides) * TAU;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const nx = basis[0] * cos + basis[3] * sin;
      const ny = basis[1] * cos + basis[4] * sin;
      const nz = basis[2] * cos + basis[5] * sin;
      const lobes = 0.55 * Math.sin(angle * 3 + spec.twist) + 0.45 * Math.sin(angle * 5 - spec.twist * 0.7 + 2.1);
      const reach = spec.radius * (1 + spec.foot * (1 + 0.4 * Math.cos(angle * BUTTRESSES + BUTTRESS_PHASE)) + spec.lump * lobes);
      const groove = spec.ribs > 0 ? FLUTE_DEPTH * (0.5 + 0.5 * Math.cos(angle * spec.ribs)) ** 1.5 : 0;
      const slope = spec.ribs > 0 ? 0.75 * FLUTE_DEPTH * spec.ribs * (0.5 + 0.5 * Math.cos(angle * spec.ribs)) ** 0.5 * Math.sin(angle * spec.ribs) : 0;
      const v = this.vertex * 3;
      this.positions[v] = spec.cx + nx * reach * (1 - groove);
      this.positions[v + 1] = spec.cy + ny * reach * (1 - groove);
      this.positions[v + 2] = spec.cz + nz * reach * (1 - groove);
      const tilt = 1 / Math.hypot(1, slope);
      this.normals[v] = (nx - (basis[3] * cos - basis[0] * sin) * slope) * tilt;
      this.normals[v + 1] = (ny - (basis[4] * cos - basis[1] * sin) * slope) * tilt;
      this.normals[v + 2] = (nz - (basis[5] * cos - basis[2] * sin) * slope) * tilt;
      this.uvs[this.vertex * 2] = side / spec.sides;
      this.uvs[this.vertex * 2 + 1] = spec.path;
      this.branchFactor[this.vertex] = spec.flex;
      this.roughness[this.vertex] = spec.grain;
      this.rules[this.vertex] = spec.rule;
      this.limbs[this.vertex] = spec.limb;
      this.shade[this.vertex] = this.canopy.skyAt(this.positions[v], this.positions[v + 1], this.positions[v + 2]);
      this.vertex++;
    }
    return first;
  }

  band(from: number, to: number, sides: number): void {
    for (let side = 0; side < sides; side++) {
      this.indices.set([from + side, from + side + 1, to + side, from + side + 1, to + side + 1, to + side], this.cursor);
      this.cursor += 6;
    }
  }

  sprout(from: number, to: number, ribs: number, { gap, sites }: Areoles): void {
    const [low, high] = [this.uvs[from * 2 + 1], this.uvs[to * 2 + 1]];
    for (let step = Math.ceil(low / gap - 0.5); (step + 0.5) * gap < high; step++) {
      const blend = ((step + 0.5) * gap - low) / (high - low);
      for (let rib = 0; rib < ribs; rib++) {
        const [near, far] = [from + rib * SIDES_PER_RIB + SIDES_PER_RIB / 2, to + rib * SIDES_PER_RIB + SIDES_PER_RIB / 2];
        const at = (source: Float32Array, axis: number) => source[near * 3 + axis] + (source[far * 3 + axis] - source[near * 3 + axis]) * blend;
        sites.push(at(this.positions, 0), at(this.positions, 1), at(this.positions, 2), at(this.normals, 0), at(this.normals, 1), at(this.normals, 2), this.branchFactor[near], this.rules[near], this.limbs[near]);
      }
    }
  }

  cap(ring: number, sides: number, x: number, y: number, z: number, nx: number, ny: number, nz: number, path: number): void {
    const tip = this.vertex;
    this.positions.set([x, y, z], tip * 3);
    this.normals.set([nx, ny, nz], tip * 3);
    this.uvs.set([0.5, path], tip * 2);
    this.branchFactor[tip] = this.branchFactor[ring];
    this.roughness[tip] = this.roughness[ring];
    this.rules[tip] = this.rules[ring];
    this.limbs[tip] = this.limbs[ring];
    this.shade[tip] = this.shade[ring];
    for (let side = 0; side < sides; side++) {
      this.indices.set([ring + side, ring + side + 1, tip], this.cursor);
      this.cursor += 3;
    }
    this.vertex++;
  }

  toMesh(): MeshData {
    return {
      attributes: {
        position: { array: this.positions, itemSize: 3 },
        normal: { array: this.normals, itemSize: 3 },
        uv: { array: this.uvs, itemSize: 2 },
        aBranchFactor: { array: this.branchFactor, itemSize: 1 },
        aBarkRoughness: { array: this.roughness, itemSize: 1 },
        aRule: { array: this.rules, itemSize: 1 },
        aLimb: { array: this.limbs, itemSize: 1 },
        aShade: { array: this.shade, itemSize: 1 },
      },
      index: this.indices,
    };
  }
}
