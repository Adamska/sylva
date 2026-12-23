import type { Canopy } from './canopy';
import type { MeshData } from './meshData';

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
  foot: number;
  lump: number;
  twist: number;
}

export class BarkWriter {
  private readonly positions: Float32Array;
  private readonly normals: Float32Array;
  private readonly uvs: Float32Array;
  private readonly branchFactor: Float32Array;
  private readonly roughness: Float32Array;
  private readonly rules: Float32Array;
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
      const v = this.vertex * 3;
      this.positions[v] = spec.cx + nx * reach;
      this.positions[v + 1] = spec.cy + ny * reach;
      this.positions[v + 2] = spec.cz + nz * reach;
      this.normals[v] = nx;
      this.normals[v + 1] = ny;
      this.normals[v + 2] = nz;
      this.uvs[this.vertex * 2] = side / spec.sides;
      this.uvs[this.vertex * 2 + 1] = spec.path;
      this.branchFactor[this.vertex] = spec.flex;
      this.roughness[this.vertex] = spec.grain;
      this.rules[this.vertex] = spec.rule;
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

  cap(ring: number, sides: number, x: number, y: number, z: number, nx: number, ny: number, nz: number, path: number): void {
    const tip = this.vertex;
    this.positions.set([x, y, z], tip * 3);
    this.normals.set([nx, ny, nz], tip * 3);
    this.uvs.set([0.5, path], tip * 2);
    this.branchFactor[tip] = this.branchFactor[ring];
    this.roughness[tip] = this.roughness[ring];
    this.rules[tip] = this.rules[ring];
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
        aShade: { array: this.shade, itemSize: 1 },
      },
      index: this.indices,
    };
  }
}
