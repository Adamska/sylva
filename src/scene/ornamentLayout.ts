import { Color } from 'three';
import { createRng } from '@/engine/random';
import { GOLD, hangBaubles, MAX_BAUBLES } from './baubleLayout';
import { measureCrown, type Crown } from './crownEnvelope';
import { Batch, FINISH, type Rgb } from './ornamentBatch';
import type { DisplayedSpecimen } from './studioBridge';

const linear = (hex: string): Rgb => new Color(hex).toArray() as [number, number, number];
const WIRE = linear('#0c1f12');
const WARM = linear('#ffd9a0');
const MAX_SMALL = 2600;
const LIGHT_PITCH = 0.064;
const BEAD_PITCH = 0.165;
const TAU = Math.PI * 2;

export interface OrnamentLayout {
  baubles: Batch;
  lamps: Batch;
  beads: Batch;
  star: Batch;
  wire: Batch;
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
  const layout: OrnamentLayout = { baubles: new Batch(MAX_BAUBLES), lamps: new Batch(MAX_SMALL), beads: new Batch(MAX_SMALL), star: new Batch(1), wire: new Batch(MAX_SMALL) };
  const { span } = crown;

  hangBaubles(specimen, crown, rng, layout.baubles);
  wind(crown, { turns: coilTurns(crown, LIGHT_PITCH), phase: rng() * TAU, inset: 1.04, spacing: span * 0.0215, swags: 5, sag: span * 0.016 }, (x, y, z, flex, along) => {
    const wobble = span * (0.005 * Math.sin(along * 310) + 0.007 * Math.sin(along * 83 + 1.3));
    const order = 0.05 + 0.75 * along;
    const power = rng() < 0.08 ? 0.3 : 0.62 + 0.55 * rng() ** 1.6;
    layout.wire.add(x, y + wobble, z, flex, span * 0.0013, order, 0, WIRE, FINISH.wire, 0);
    layout.lamps.add(x, y + wobble + span * 0.002 * (rng() - 0.5), z, flex, span * (0.0031 + 0.0008 * rng()), order, rng(), WARM, FINISH.bulb, power);
  });
  wind(crown, { turns: coilTurns(crown, BEAD_PITCH), phase: rng() * TAU, inset: 1.06, spacing: span * 0.0118, swags: 7, sag: span * 0.022 }, (x, y, z, flex, along) => {
    layout.beads.add(x, y, z, flex, span * 0.0054, 0.1 + 0.75 * along, rng(), GOLD, FINISH.gloss, 0);
  });
  layout.star.add(crown.tip[0], crown.top, crown.tip[1], crown.tipFlex, span * 0.07, 1, 0, GOLD, FINISH.star, 0);
  return layout;
}
