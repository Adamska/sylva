import { Data3DTexture, LinearFilter, RGBAFormat, Vector3 } from 'three';
import type { OrnamentLayout } from './ornamentLayout';
import type { DisplayedSpecimen } from './studioBridge';

const COARSE = [32, 38, 32] as const;
const FINE = [64, 76, 64] as const;
const MARGIN = 0.34;
const RAY_STEPS = 6;
const EXTINCTION = 0.34;
const GLOW_REACH = 0.3;
const GLOW_CORE = 0.045;
const LOAD_REACH = 0.24;
const SPRAY_VERTICES = 6;
const RAYS = Array.from({ length: 14 }, (_, ray) => {
  const rise = 0.94 - (ray / 13) * 1.5;
  const turn = ray * 2.39996323;
  const flat = Math.sqrt(Math.max(0, 1 - rise * rise));
  return [Math.cos(turn) * flat, rise, Math.sin(turn) * flat, rise > 0 ? 1 : 0.6] as const;
});

type Grid = readonly [number, number, number];
export interface TrimVolume {
  texture: Data3DTexture;
  base: Vector3;
  span: Vector3;
}

const blankTexels = new Uint8Array([255, 0, 0, 0]);
export const BLANK_TRIM = new Data3DTexture(blankTexels, 1, 1, 1);
BLANK_TRIM.needsUpdate = true;

function countSprays(specimen: DisplayedSpecimen, base: Vector3, span: Vector3): Float32Array {
  const anchor = specimen.foliage.getAttribute('aAnchor');
  const axis = specimen.foliage.getAttribute('aAxis');
  const [columns, rows, slices] = COARSE;
  const density = new Float32Array(columns * rows * slices);
  for (let vertex = 0; vertex < anchor.count; vertex += SPRAY_VERTICES) {
    for (const along of [0.04, 0.15]) {
      const x = Math.floor(((anchor.getX(vertex) + axis.getX(vertex) * along - base.x) / span.x) * columns);
      const y = Math.floor(((anchor.getY(vertex) + axis.getY(vertex) * along - base.y) / span.y) * rows);
      const z = Math.floor(((anchor.getZ(vertex) + axis.getZ(vertex) * along - base.z) / span.z) * slices);
      if (x >= 0 && y >= 0 && z >= 0 && x < columns && y < rows && z < slices) density[(z * rows + y) * columns + x] += 0.5;
    }
  }
  return density;
}

function openness(density: Float32Array): Float32Array {
  const [columns, rows, slices] = COARSE;
  const open = new Float32Array(density.length);
  const total = RAYS.reduce((sum, ray) => sum + ray[3], 0);
  for (let z = 0; z < slices; z++) {
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < columns; x++) {
        let light = 0;
        for (const [dx, dy, dz, weight] of RAYS) {
          let depth = 0;
          for (let step = 1; step <= RAY_STEPS; step++) {
            const reach = step * (0.8 + step * 0.12);
            const cx = Math.round(x + dx * reach);
            const cy = Math.round(y + dy * reach);
            const cz = Math.round(z + dz * reach);
            if (cx < 0 || cy < 0 || cz < 0 || cx >= columns || cy >= rows || cz >= slices) break;
            depth += density[(cz * rows + cy) * columns + cx];
          }
          light += weight * Math.exp(-depth * EXTINCTION);
        }
        open[(z * rows + y) * columns + x] = light / total;
      }
    }
  }
  return open;
}

function enlarge(field: Float32Array): Float32Array {
  const [columns, rows, slices] = COARSE;
  const [width, height, depth] = FINE;
  const large = new Float32Array(width * height * depth);
  const lattice = (size: number, count: number) =>
    Array.from({ length: size }, (_, index) => {
      const at = Math.min(count - 1, Math.max(0, ((index + 0.5) / size) * count - 0.5));
      const low = Math.min(count - 2, Math.floor(at));
      return [low, at - low] as const;
    });
  const [across, up, along] = [lattice(width, columns), lattice(height, rows), lattice(depth, slices)];
  for (let z = 0; z < depth; z++) {
    const [z0, fz] = along[z];
    for (let y = 0; y < height; y++) {
      const [y0, fy] = up[y];
      const near = (z0 * rows + y0) * columns;
      const far = near + rows * columns;
      for (let x = 0; x < width; x++) {
        const [x0, fx] = across[x];
        const row = (start: number) => field[start + x0] * (1 - fx) + field[start + x0 + 1] * fx;
        large[(z * height + y) * width + x] = (row(near) * (1 - fy) + row(near + columns) * fy) * (1 - fz) + (row(far) * (1 - fy) + row(far + columns) * fy) * fz;
      }
    }
  }
  return large;
}

function splat(grid: Grid, base: Vector3, span: Vector3, x: number, y: number, z: number, reach: number, visit: (cell: number, distance: number) => void): void {
  const size = [span.x / grid[0], span.y / grid[1], span.z / grid[2]];
  const from = [x - base.x, y - base.y, z - base.z];
  const low = from.map((value, axis) => Math.max(0, Math.ceil((value - reach) / size[axis] - 0.5)));
  const high = from.map((value, axis) => Math.min(grid[axis] - 1, Math.floor((value + reach) / size[axis] - 0.5)));
  for (let k = low[2]; k <= high[2]; k++) {
    for (let j = low[1]; j <= high[1]; j++) {
      for (let i = low[0]; i <= high[0]; i++) {
        const distance = Math.hypot((i + 0.5) * size[0] - from[0], (j + 0.5) * size[1] - from[1], (k + 0.5) * size[2] - from[2]);
        if (distance < reach) visit((k * grid[1] + j) * grid[0] + i, distance);
      }
    }
  }
}

export function bakeTrimVolume(specimen: DisplayedSpecimen, layout: OrnamentLayout, hang: number): TrimVolume {
  specimen.foliage.computeBoundingBox();
  const bounds = specimen.foliage.boundingBox?.clone().expandByScalar(MARGIN);
  const base = bounds?.min ?? new Vector3();
  const span = bounds ? bounds.max.clone().sub(bounds.min) : new Vector3(1, 1, 1);
  const density = countSprays(specimen, base, span);
  const open = enlarge(openness(density));
  const crowd = enlarge(density);
  const glow = new Float32Array(open.length);
  const load = new Float32Array(open.length);
  const { lamps, baubles } = layout;

  for (let item = 0; item < lamps.count; item++) {
    const [x, y, z] = lamps.anchor.subarray(item * 3, item * 3 + 3);
    const power = lamps.look[item * 2 + 1];
    splat(FINE, base, span, x, y, z, GLOW_REACH, (cell, distance) => {
      const fade = 1 - distance / GLOW_REACH;
      glow[cell] += (power * fade * fade) / (1 + (distance / GLOW_CORE) ** 2);
    });
  }
  for (let item = 0; item < baubles.count; item++) {
    const [x, y, z] = baubles.anchor.subarray(item * 3, item * 3 + 3);
    const size = baubles.traits[item * 4 + 1];
    splat(FINE, base, span, x, y - (hang + 1) * size, z, size * 2.6, (cell, distance) => {
      open[cell] *= 1 - 0.7 * Math.min(1, size / Math.max(distance, size)) ** 2 * (1 - distance / (size * 2.6));
    });
    splat(FINE, base, span, x, y, z, LOAD_REACH, (cell, distance) => {
      const pull = (1 - (distance / LOAD_REACH) ** 2) ** 2;
      load[cell] = Math.max(load[cell], pull * Math.min(1, size / (0.03 * specimen.stats.height)));
    });
  }

  const texels = new Uint8Array(open.length * 4);
  for (let cell = 0; cell < open.length; cell++) {
    texels[cell * 4] = 255 * open[cell];
    texels[cell * 4 + 1] = 255 * Math.sqrt(Math.min(1, glow[cell]));
    texels[cell * 4 + 2] = 255 * Math.min(1, crowd[cell] / 8);
    texels[cell * 4 + 3] = 255 * load[cell];
  }
  const texture = new Data3DTexture(texels, ...FINE);
  texture.format = RGBAFormat;
  texture.minFilter = texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return { texture, base, span };
}
