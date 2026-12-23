import { ORGAN_NODE, type Skeleton } from './turtle';

export interface Canopy {
  skyAt: (x: number, y: number, z: number) => number;
}

export interface CanopyCover {
  leafArea: number;
  organArea: number;
}

const RESOLUTION = 20;
const EXTINCTION = 0.5;
const MIN_CELL = 0.02;
const OPEN_SKY: Canopy = { skyAt: () => 1 };
const RAYS: readonly (readonly [number, number, number, number])[] = [
  [0, 1, 0, 0.32],
  [0.64, 0.77, 0, 0.17],
  [-0.64, 0.77, 0, 0.17],
  [0, 0.77, 0.64, 0.17],
  [0, 0.77, -0.64, 0.17],
];

export function measureCanopy(skeleton: Skeleton, cover: CanopyCover): Canopy {
  const { leafCount, leafOrigins, leafScales, leafKinds } = skeleton;
  if (leafCount === 0) return OPEN_SKY;

  const low = [Infinity, Infinity, Infinity];
  const high = [-Infinity, -Infinity, -Infinity];
  for (let node = 0; node < leafCount; node++) {
    for (let axis = 0; axis < 3; axis++) {
      const value = leafOrigins[node * 3 + axis];
      low[axis] = Math.min(low[axis], value);
      high[axis] = Math.max(high[axis], value);
    }
  }
  const cell = Math.max(MIN_CELL, Math.max(high[0] - low[0], high[1] - low[1], high[2] - low[2]) / RESOLUTION);
  const size = [0, 1, 2].map((axis) => Math.ceil((high[axis] - low[axis]) / cell) + 3);
  const origin = [0, 1, 2].map((axis) => low[axis] - cell * 1.5);
  const [nx, ny, nz] = size;
  const depth = new Float32Array(nx * ny * nz);
  const at = (x: number, y: number, z: number) => (z * ny + y) * nx + x;
  const perArea = (EXTINCTION * cell) / cell ** 3;

  for (let node = 0; node < leafCount; node++) {
    const o = node * 3;
    const area = (leafKinds[node] === ORGAN_NODE ? cover.organArea : cover.leafArea) * leafScales[node] ** 2;
    const gx = (leafOrigins[o] - origin[0]) / cell - 0.5;
    const gy = (leafOrigins[o + 1] - origin[1]) / cell - 0.5;
    const gz = (leafOrigins[o + 2] - origin[2]) / cell - 0.5;
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const z0 = Math.floor(gz);
    for (let corner = 0; corner < 8; corner++) {
      const dx = corner & 1;
      const dy = (corner >> 1) & 1;
      const dz = corner >> 2;
      const weight = (dx ? gx - x0 : 1 - gx + x0) * (dy ? gy - y0 : 1 - gy + y0) * (dz ? gz - z0 : 1 - gz + z0);
      depth[at(x0 + dx, y0 + dy, z0 + dz)] += area * perArea * weight;
    }
  }

  const sky = new Float32Array(depth.length);
  for (let z = 0; z < nz; z++) {
    for (let y = 0; y < ny; y++) {
      for (let x = 0; x < nx; x++) {
        let open = 0;
        for (const [rx, ry, rz, weight] of RAYS) {
          let thickness = depth[at(x, y, z)] * 0.35;
          for (let step = 1; step < ny + nx; step++) {
            const sx = Math.round(x + rx * step);
            const sy = Math.round(y + ry * step);
            const sz = Math.round(z + rz * step);
            if (sx < 0 || sx >= nx || sy >= ny || sz < 0 || sz >= nz) break;
            thickness += depth[at(sx, sy, sz)];
          }
          open += weight * Math.exp(-thickness);
        }
        sky[at(x, y, z)] = open;
      }
    }
  }

  const clampTo = (value: number, limit: number) => Math.min(limit - 1.001, Math.max(0, value));
  return {
    skyAt: (px, py, pz) => {
      const gx = clampTo((px - origin[0]) / cell - 0.5, nx);
      const gy = clampTo((py - origin[1]) / cell - 0.5, ny);
      const gz = clampTo((pz - origin[2]) / cell - 0.5, nz);
      const x0 = Math.floor(gx);
      const y0 = Math.floor(gy);
      const z0 = Math.floor(gz);
      const fx = gx - x0;
      const fy = gy - y0;
      const fz = gz - z0;
      const row = (y: number, z: number) => sky[at(x0, y, z)] * (1 - fx) + sky[at(x0 + 1, y, z)] * fx;
      const near = row(y0, z0) * (1 - fy) + row(y0 + 1, z0) * fy;
      const far = row(y0, z0 + 1) * (1 - fy) + row(y0 + 1, z0 + 1) * fy;
      return near * (1 - fz) + far * fz;
    },
  };
}
