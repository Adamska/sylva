import { Color } from 'three';
import { createRng, type Rng } from '@/engine/random';
import { measureCrown, type Crown } from './crownEnvelope';
import type { DisplayedSpecimen } from './studioBridge';

export const FINISH = { gloss: 0, satin: 1, glitter: 2, bulb: 3, star: 4, wire: 5 } as const;

type Finish = (typeof FINISH)[keyof typeof FINISH];
type Rgb = readonly [number, number, number];

const linear = (hex: string): Rgb => new Color(hex).toArray() as [number, number, number];
const RUBY = linear('#b30a20');
const GOLD = linear('#e0a236');
const SILVER = linear('#dfe6ee');
const SAPPHIRE = linear('#143467');
const CHAMPAGNE = linear('#efe6d8');
const WIRE = linear('#0c1f12');
const WARM = linear('#ffd9a0');
const BAUBLE_STYLES: readonly (readonly [share: number, tint: Rgb, finish: Finish])[] = [
  [0.31, RUBY, FINISH.gloss],
  [0.22, GOLD, FINISH.gloss],
  [0.12, RUBY, FINISH.satin],
  [0.12, CHAMPAGNE, FINISH.glitter],
  [0.12, SILVER, FINISH.gloss],
  [0.11, SAPPHIRE, FINISH.gloss],
];
const MAX_BAUBLES = 120;
const MAX_SMALL = 2600;
const LIGHT_PITCH = 0.064;
const BEAD_PITCH = 0.165;
const TAU = Math.PI * 2;

export class Batch {
  count = 0;
  readonly anchor: Float32Array;
  readonly traits: Float32Array;
  readonly tint: Float32Array;
  readonly look: Float32Array;

  constructor(capacity: number) {
    this.anchor = new Float32Array(capacity * 3);
    this.traits = new Float32Array(capacity * 4);
    this.tint = new Float32Array(capacity * 3);
    this.look = new Float32Array(capacity * 2);
  }

  add(x: number, y: number, z: number, flex: number, size: number, order: number, phase: number, tint: Rgb, finish: Finish, swing: number): void {
    if (this.count * 2 >= this.look.length) return;
    this.anchor.set([x, y, z], this.count * 3);
    this.traits.set([flex, size, order, phase], this.count * 4);
    this.tint.set(tint, this.count * 3);
    this.look.set([finish, swing], this.count * 2);
    this.count++;
  }
}

export interface OrnamentLayout {
  baubles: Batch;
  small: Batch;
  star: Batch;
  wire: Batch;
  coil: readonly [start: number, rise: number, phase: number];
}

function hangBaubles(crown: Crown, rng: Rng, batch: Batch): void {
  const gap = crown.span * 0.074;
  const placed: number[] = [];
  const order = crown.tips.map((_, index) => index);
  for (let index = order.length - 1; index > 0; index--) {
    const swap = Math.floor(rng() * (index + 1));
    [order[index], order[swap]] = [order[swap], order[index]];
  }
  for (const index of order) {
    const tip = crown.tips[index];
    const share = (tip.y - crown.floor) / crown.span;
    if (share < 0.07 || share > 0.9 || batch.count >= MAX_BAUBLES) continue;
    let crowded = false;
    for (let other = 0; other < placed.length && !crowded; other += 3) crowded = Math.hypot(tip.x - placed[other], tip.y - placed[other + 1], tip.z - placed[other + 2]) < gap;
    if (crowded) continue;
    placed.push(tip.x, tip.y, tip.z);
    let pick = rng();
    const style = BAUBLE_STYLES.find(([portion]) => (pick -= portion) < 0) ?? BAUBLE_STYLES[0];
    const [axisX, axisZ] = crown.axis(tip.y);
    const size = crown.span * (0.0205 + 0.0115 * (1 - share)) * (0.86 + 0.28 * rng());
    batch.add(axisX + (tip.x - axisX) * 1.05, tip.y - crown.span * 0.004, axisZ + (tip.z - axisZ) * 1.05, tip.flex, size, 0.1 + 0.7 * share, rng(), style[1], style[2], 1);
  }
}

interface Coil {
  turns: number;
  phase: number;
  inset: number;
  spacing: number;
  swags: number;
  sag: number;
}

const coilStart = (crown: Crown) => Math.max(crown.floor + crown.span * 0.07, crown.skirt);
const coilEnd = (crown: Crown) => crown.top - crown.span * 0.11;
const coilRise = (crown: Crown, turns: number) => (coilEnd(crown) - coilStart(crown)) / (turns * TAU);
const coilTurns = (crown: Crown, pitch: number) => Math.max(2, Math.round((coilEnd(crown) - coilStart(crown)) / (crown.span * pitch)));

function wind(crown: Crown, coil: Coil, visit: (x: number, y: number, z: number, flex: number, along: number) => void): void {
  const start = coilStart(crown);
  const end = coilEnd(crown);
  const rise = coilRise(crown, coil.turns);
  let angle = coil.phase;
  for (let height = start, guard = 0; height < end && guard < MAX_SMALL; guard++) {
    const drape = coil.swags > 0 ? Math.sin(Math.PI * (((angle * coil.swags) / TAU) % 1)) ** 2 : 0;
    const radius = crown.radius(height, angle) * coil.inset * (1 - 0.06 * drape);
    const [axisX, axisZ] = crown.axis(height);
    visit(axisX + Math.cos(angle) * radius, height - coil.sag * drape, axisZ + Math.sin(angle) * radius, crown.flex(height, angle) * coil.inset, (height - start) / (end - start));
    const turn = coil.spacing / Math.hypot(Math.max(radius, coil.spacing), rise);
    angle += turn;
    height += rise * turn;
  }
}

export function layOutOrnaments(specimen: DisplayedSpecimen): OrnamentLayout | null {
  const crown = measureCrown(specimen);
  if (!crown) return null;
  const rng = createRng((Math.round(specimen.stats.height * 1e4) ^ specimen.stats.segments) >>> 0);
  const lights = { turns: coilTurns(crown, LIGHT_PITCH), phase: rng() * TAU, inset: 1.04, spacing: crown.span * 0.026, swags: 5, sag: crown.span * 0.016 };
  const layout: OrnamentLayout = { baubles: new Batch(MAX_BAUBLES), small: new Batch(MAX_SMALL), star: new Batch(1), wire: new Batch(MAX_SMALL), coil: [coilStart(crown), coilRise(crown, lights.turns), lights.phase] };
  const { span } = crown;

  hangBaubles(crown, rng, layout.baubles);
  wind(crown, lights, (x, y, z, flex, along) => {
    const wobble = span * (0.005 * Math.sin(along * 310) + 0.007 * Math.sin(along * 83 + 1.3));
    layout.wire.add(x, y + wobble, z, flex, span * 0.0016, 0.05 + 0.75 * along, 0, WIRE, FINISH.wire, 0);
    layout.small.add(x, y + wobble, z, flex, span * 0.0047, 0.05 + 0.75 * along, rng(), WARM, FINISH.bulb, 0);
  });
  wind(crown, { turns: coilTurns(crown, BEAD_PITCH), phase: rng() * TAU, inset: 1.06, spacing: span * 0.0118, swags: 7, sag: span * 0.022 }, (x, y, z, flex, along) => {
    layout.small.add(x, y, z, flex, span * 0.0056, 0.1 + 0.75 * along, rng(), GOLD, FINISH.gloss, 0);
  });
  layout.star.add(crown.tip[0], crown.top, crown.tip[1], crown.tipFlex, span * 0.07, 1, 0, GOLD, FINISH.star, 0);
  return layout;
}
