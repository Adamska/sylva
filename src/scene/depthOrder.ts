import { Vector3, type BufferGeometry, type Camera, type Object3D } from 'three';

const BINS = 1024;
const STEADY = Math.cos((9 * Math.PI) / 180);
const PAUSE_SECONDS = 0.12;

export interface DepthOrder {
  track: (camera: Camera, holder: Object3D, clock: number) => void;
}

export function createDepthOrder(geometry: BufferGeometry): DepthOrder {
  const index = geometry.getIndex();
  const position = geometry.getAttribute('position');
  if (!index) return { track: () => {} };
  const source = index.array.slice();
  const target = index.array;
  const total = source.length / 3;
  const sites = new Float32Array(total * 3);
  let reach = 1e-3;
  for (let face = 0; face < total; face++) {
    const vertex = source[face * 3];
    const [x, y, z] = [position.getX(vertex), position.getY(vertex), position.getZ(vertex)];
    sites.set([x, y, z], face * 3);
    reach = Math.max(reach, Math.hypot(x, y, z));
  }
  const bins = new Uint16Array(total);
  const starts = new Uint32Array(BINS + 1);
  const toEye = new Vector3();
  const last = new Vector3();
  let sorted = -Infinity;

  return {
    track: (camera, holder, clock) => {
      holder.worldToLocal(camera.getWorldPosition(toEye)).normalize();
      if (toEye.dot(last) > STEADY || Math.abs(clock - sorted) < PAUSE_SECONDS) return;
      last.copy(toEye);
      sorted = clock;
      starts.fill(0);
      const { x, y, z } = toEye;
      const gain = (BINS - 1) / (2 * reach);
      for (let face = 0; face < total; face++) {
        const nearness = sites[face * 3] * x + sites[face * 3 + 1] * y + sites[face * 3 + 2] * z;
        const bin = Math.floor((reach - nearness) * gain);
        bins[face] = bin;
        starts[bin + 1]++;
      }
      for (let bin = 0; bin < BINS; bin++) starts[bin + 1] += starts[bin];
      for (let face = 0; face < total; face++) {
        const slot = starts[bins[face]]++ * 3;
        target[slot] = source[face * 3];
        target[slot + 1] = source[face * 3 + 1];
        target[slot + 2] = source[face * 3 + 2];
      }
      index.needsUpdate = true;
    },
  };
}
