import { BufferAttribute, BufferGeometry } from 'three';
import { FLOOR_LEVEL } from '@/engine/stage';

const RINGS = 84;
const SPOKES = 180;
const PLATEAU = 0.7;
const TAU = Math.PI * 2;

const shore = (angle: number) => 2.85 + 0.38 * Math.sin(angle * 2 + 0.6) + 0.26 * Math.sin(angle * 3 + 2.1) + 0.13 * Math.sin(angle * 7 + 0.4) + 0.06 * Math.sin(angle * 13 + 1.9);

export function hillHeight(x: number, z: number): number {
  const reach = Math.hypot(x, z);
  const fall = Math.min(1, Math.max(0, (reach - PLATEAU) / (shore(Math.atan2(z, x)) - PLATEAU)));
  const eased = fall * fall * (3 - 2 * fall);
  const drift = Math.sin(x * 2.1 + z * 1.3 + 0.7) * Math.cos(z * 2.7 - x * 0.9) + 0.45 * Math.sin(x * 4.9 - z * 3.7) + 0.25 * Math.cos(x * 8.3 + z * 7.1);
  const swell = 0.034 * drift * Math.min(1, reach * 1.4) * (1 - fall ** 4);
  return 0.012 + 0.05 * Math.exp(-reach * reach * 14) + swell + (FLOOR_LEVEL - 0.05) * eased ** 0.92;
}

export function createSnowHill(): BufferGeometry {
  const position = new Float32Array((RINGS * SPOKES + 1) * 3);
  const index: number[] = [];
  position[1] = hillHeight(0, 0);
  for (let ring = 1; ring <= RINGS; ring++) {
    for (let spoke = 0; spoke < SPOKES; spoke++) {
      const angle = (spoke / SPOKES) * TAU;
      const reach = (shore(angle) + 0.02) * (ring / RINGS) ** 0.9;
      const x = Math.cos(angle) * reach;
      const z = Math.sin(angle) * reach;
      position.set([x, hillHeight(x, z), z], (1 + (ring - 1) * SPOKES + spoke) * 3);
      const next = (spoke + 1) % SPOKES;
      const outer = 1 + (ring - 1) * SPOKES;
      if (ring === 1) index.push(0, outer + next, outer + spoke);
      else index.push(outer - SPOKES + spoke, outer - SPOKES + next, outer + spoke, outer - SPOKES + next, outer + next, outer + spoke);
    }
  }
  const hill = new BufferGeometry();
  hill.setAttribute('position', new BufferAttribute(position, 3));
  hill.setIndex(index);
  hill.computeVertexNormals();
  return hill;
}
