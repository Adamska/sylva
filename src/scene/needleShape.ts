import { BufferAttribute, BufferGeometry, Vector3 } from 'three';
import { createRng } from '@/engine/random';

const STATIONS = 15;
const HALF_WIDTH = 0.22;
const SLANT = 2.7;
const CROWN_NEEDLES = 14;
const GIRTH = 0.0125;
const STEM = 0.011;
const UP = new Vector3(0, 1, 0);

const ramp = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

export function createSprayShape(): BufferGeometry {
  const position: number[] = [];
  const normal: number[] = [];
  const core: number[] = [];
  const mark: number[] = [];
  const index: number[] = [];
  const rng = createRng(77);
  const across = new Vector3();
  const over = new Vector3();
  const heading = new Vector3();

  const spike = (path: readonly Vector3[], girths: readonly number[], thickness: number, dice: number, stem: boolean) => {
    const first = position.length / 3;
    path.forEach((point, ring) => {
      heading.copy(path[Math.min(ring + 1, path.length - 1)]).sub(path[Math.max(ring - 1, 0)]).normalize();
      across.crossVectors(UP, heading).normalize();
      if (across.lengthSq() < 0.5) across.set(1, 0, 0);
      over.crossVectors(heading, across).normalize();
      const along = stem ? -1 : ring / (path.length - 1);
      const last = ring === path.length - 1;
      for (let corner = 0; corner < (last ? 1 : 3); corner++) {
        const turn = (corner / 3) * Math.PI * 2 + Math.PI / 2;
        const [x, y] = last ? [0, 0] : [Math.cos(turn), Math.sin(turn)];
        position.push(point.x + (across.x * x + over.x * y * thickness) * girths[ring], point.y + (across.y * x + over.y * y * thickness) * girths[ring], point.z + (across.z * x + over.z * y * thickness) * girths[ring]);
        const outward = last ? heading.clone() : across.clone().multiplyScalar(x * thickness).addScaledVector(over, y).normalize();
        normal.push(outward.x, outward.y, outward.z);
        core.push(point.x, point.y, point.z);
        mark.push(along, dice);
      }
      if (ring === 0) return;
      const base = first + (ring - 1) * 3;
      for (let corner = 0; corner < 3; corner++) {
        const next = (corner + 1) % 3;
        if (last) index.push(base + corner, base + next, base + 3);
        else index.push(base + corner, base + next, base + 3 + corner, base + next, base + 3 + next, base + 3 + corner);
      }
    });
  };

  spike([new Vector3(0, 0, 0.005), new Vector3(0, 0, 0.6), new Vector3(0, 0, 0.97)], [STEM, STEM * 0.8, 0], 1, 0.5, true);
  for (const side of [-1, 1]) {
    for (let station = 0; station < STATIONS; station++) {
      const dice = rng();
      const root = (station + 0.5 - (side < 0 ? 0.5 : 0)) / STATIONS;
      const reach = (1 - 0.42 * ramp(0.7, 1, root) - 0.3 * (1 - ramp(0, 0.16, root))) * (0.78 + 0.24 * dice);
      const lift = 0.05 + 0.07 * rng();
      const at = (share: number) => new Vector3(side * reach * HALF_WIDTH * share, lift * share * (0.4 + 0.6 * share), root + ((SLANT * reach) / STATIONS) * share * (1 + 0.12 * share));
      if (root > 0.01) spike([at(0.02), at(0.55), at(1)], [GIRTH * 0.8, GIRTH, 0], 0.55, dice, false);
    }
  }
  for (let needle = 0; needle < CROWN_NEEDLES; needle++) {
    const dice = rng();
    const root = 0.05 + (needle / CROWN_NEEDLES) * 0.88;
    const lean = (needle % 2 ? 1 : -1) * (0.25 + 0.5 * rng());
    const reach = HALF_WIDTH * (0.62 + 0.3 * rng()) * (1 - 0.35 * ramp(0.7, 1, root));
    const at = (share: number) => new Vector3(lean * reach * share, reach * share * (0.62 - 0.12 * share), root + reach * share * (0.75 + 0.2 * share));
    spike([at(0.02), at(0.55), at(1)], [GIRTH * 0.75, GIRTH * 0.95, 0], 0.55, dice, false);
  }

  const shape = new BufferGeometry();
  shape.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  shape.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3));
  shape.setAttribute('aCore', new BufferAttribute(new Float32Array(core), 3));
  shape.setAttribute('aMark', new BufferAttribute(new Float32Array(mark), 2));
  shape.setIndex(index);
  return shape;
}
