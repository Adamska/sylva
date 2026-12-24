import { Vector4 } from 'three';
import { GIFTS } from './giftKit';

export const GROUND_SPAN = 6.6;
const STRIDE = 0.27;
const STANCE = 0.075;
const CLEARANCE = 1.15;
const TRAILS: readonly (readonly (readonly [number, number])[])[] = [
  [[2.5, 2.05], [1.85, 1.72], [1.1, 1.78], [0.35, 1.72], [-0.35, 1.66]],
  [[-0.5, 1.72], [-1.15, 1.95], [-1.75, 2.3]],
];

function walk(trail: readonly (readonly [number, number])[]): Vector4[] {
  const prints: Vector4[] = [];
  let left = 0;
  let foot = 1;
  for (let leg = 1; leg < trail.length; leg++) {
    const [fromX, fromZ] = trail[leg - 1];
    const [toX, toZ] = trail[leg];
    const length = Math.hypot(toX - fromX, toZ - fromZ);
    const [dx, dz] = [(toX - fromX) / length, (toZ - fromZ) / length];
    for (; left < length; left += STRIDE) {
      const wobble = Math.sin(prints.length * 5.3) * 0.02;
      const x = fromX + dx * left - dz * foot * (STANCE + wobble);
      const z = fromZ + dz * left + dx * foot * (STANCE + wobble);
      prints.push(new Vector4(x, z, Math.atan2(dz, dx) + foot * 0.13 + wobble * 3, foot));
      foot = -foot;
    }
    left -= length;
  }
  return prints;
}

const clear = ({ x, y }: Vector4) => GIFTS.every((gift) => Math.hypot(gift.x - x, gift.z - y) > Math.hypot(gift.size[0], gift.size[2]) * 0.5 * CLEARANCE);

export const FOOTPRINTS: readonly Vector4[] = TRAILS.flatMap(walk).filter(clear);
