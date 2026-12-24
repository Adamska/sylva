import { InstancedBufferAttribute, InstancedBufferGeometry, SphereGeometry } from 'three';
import { createRng } from '@/engine/random';
import type { DisplayedSpecimen } from './studioBridge';

const SPRAY_VERTICES = 6;
const MAX_PADS = 1900;
const OPEN_SKY = 0.24;
const LEVEL = 0.3;

const drift = (x: number, y: number, z: number) => 0.5 + 0.28 * Math.sin(x * 3.1 + y * 1.7 + 0.4) * Math.cos(z * 2.9 - y * 1.1) + 0.22 * Math.sin(x * 6.7 - z * 5.3 + y * 4.1);

export function layOutSnow(specimen: DisplayedSpecimen): InstancedBufferGeometry {
  const { foliage } = specimen;
  const position = foliage.getAttribute('position');
  const anchor = foliage.getAttribute('aAnchor');
  const axis = foliage.getAttribute('aAxis');
  const normal = foliage.getAttribute('normal');
  const shade = foliage.getAttribute('aShade');
  const phase = foliage.getAttribute('aPhase');
  const flex = foliage.getAttribute('aBranchFactor');
  const rng = createRng(anchor.count ^ 0x5a0e);
  const found: { vertex: number; rank: number; tip: number }[] = [];
  let best = -1;
  let level = 0;
  const keep = () => {
    if (best < 0 || level < LEVEL) return;
    const [x, y, z] = [anchor.getX(best), anchor.getY(best), anchor.getZ(best)];
    const load = drift(x, y, z) * (0.6 + 0.4 * level) * Math.min(1, (shade.getX(best) - OPEN_SKY) / 0.3 + 0.25);
    found.push({ vertex: best, rank: load + 0.24 * rng(), tip: load });
  };
  for (let vertex = 0; vertex < anchor.count; vertex += SPRAY_VERTICES) {
    const fresh = vertex === 0 || anchor.getX(vertex) !== anchor.getX(vertex - 1) || anchor.getY(vertex) !== anchor.getY(vertex - 1);
    if (fresh) {
      keep();
      [best, level] = [-1, 0];
    }
    if (shade.getX(vertex) < OPEN_SKY) continue;
    const lift = Math.abs(normal.getY(vertex + 1));
    if (lift > level) [best, level] = [vertex, lift];
  }
  keep();
  const chosen = found.sort((a, b) => b.rank - a.rank).slice(0, MAX_PADS).filter(({ rank }) => rank > 0.16);

  const sites = new Float32Array(chosen.length * 4);
  const axes = new Float32Array(chosen.length * 4);
  const ups = new Float32Array(chosen.length * 4);
  const traits = new Float32Array(chosen.length * 3);
  chosen.forEach(({ vertex, rank }, slot) => {
    const [ax, ay, az] = [axis.getX(vertex), axis.getY(vertex), axis.getZ(vertex)];
    const far = vertex + 4;
    const length = Math.hypot(position.getX(far) - anchor.getX(vertex), position.getY(far) - anchor.getY(vertex), position.getZ(far) - anchor.getZ(vertex));
    const side = Math.sign(normal.getY(vertex + 1)) || 1;
    const dice = rng();
    sites.set([anchor.getX(vertex), anchor.getY(vertex), anchor.getZ(vertex), flex.getX(vertex)], slot * 4);
    axes.set([ax, ay, az, length * (0.34 + 0.26 * dice)], slot * 4);
    ups.set([normal.getX(vertex + 1) * side, normal.getY(vertex + 1) * side, normal.getZ(vertex + 1) * side, length * (0.055 + 0.13 * Math.min(1, Math.max(0, (rank - 0.16) / 0.8))) * (0.75 + 0.5 * rng())], slot * 4);
    traits.set([phase.getX(vertex), shade.getX(vertex), dice], slot * 3);
  });

  const lump = new SphereGeometry(1, 14, 8);
  const pads = new InstancedBufferGeometry();
  pads.setIndex(lump.getIndex());
  pads.setAttribute('position', lump.getAttribute('position'));
  pads.setAttribute('aSite', new InstancedBufferAttribute(sites, 4));
  pads.setAttribute('aAlong', new InstancedBufferAttribute(axes, 4));
  pads.setAttribute('aUp', new InstancedBufferAttribute(ups, 4));
  pads.setAttribute('aTraits', new InstancedBufferAttribute(traits, 3));
  pads.instanceCount = chosen.length;
  return pads;
}
