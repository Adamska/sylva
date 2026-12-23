import type { DisplayedSpecimen } from './studioBridge';

const BANDS = 22;
const SECTORS = 36;
const SKIRT_SHARE = 0.45;
const FLAT_CROWN = 0.3;
const TAU = Math.PI * 2;

export interface CrownTip {
  x: number;
  y: number;
  z: number;
  flex: number;
}

export interface Crown {
  floor: number;
  top: number;
  span: number;
  tip: readonly [x: number, z: number];
  tipFlex: number;
  tips: readonly CrownTip[];
  axis: (height: number) => readonly [x: number, z: number];
  radius: (height: number, angle: number) => number;
  flex: (height: number, angle: number) => number;
  skirt: number;
}

function fillGaps(field: Float32Array, filled: Uint8Array, shrink: number): void {
  let carried = 0;
  for (let band = 0; band < BANDS; band++) {
    let sum = 0;
    let count = 0;
    for (let sector = 0; sector < SECTORS; sector++) {
      if (!filled[band * SECTORS + sector]) continue;
      sum += field[band * SECTORS + sector];
      count++;
    }
    carried = count ? sum / count : carried;
    for (let sector = 0; sector < SECTORS; sector++) if (!filled[band * SECTORS + sector]) field[band * SECTORS + sector] = carried * shrink;
  }
}

function soften(field: Float32Array): Float32Array {
  const smooth = new Float32Array(field.length);
  for (let band = 0; band < BANDS; band++) {
    const below = Math.max(0, band - 1) * SECTORS;
    const above = Math.min(BANDS - 1, band + 1) * SECTORS;
    for (let sector = 0; sector < SECTORS; sector++) {
      const left = (sector + SECTORS - 1) % SECTORS;
      const right = (sector + 1) % SECTORS;
      const here = band * SECTORS;
      smooth[here + sector] = 0.3 * field[here + sector] + 0.2 * (field[here + left] + field[here + right]) + 0.15 * (field[below + sector] + field[above + sector]);
    }
  }
  return smooth;
}

export function measureCrown(specimen: DisplayedSpecimen): Crown | null {
  const hinges = specimen.foliage.getAttribute('aAnchor');
  const bends = specimen.foliage.getAttribute('aBranchFactor');
  const wood = specimen.bark.getAttribute('position');
  const woodBends = specimen.bark.getAttribute('aBranchFactor');
  if (!hinges || !bends || !wood || hinges.count < 30 || wood.count === 0) return null;

  let peak = 0;
  for (let vertex = 1; vertex < wood.count; vertex++) if (wood.getY(vertex) > wood.getY(peak)) peak = vertex;
  const top = wood.getY(peak);
  const lowest = (sites: typeof hinges) => {
    let low = Infinity;
    for (let vertex = 0; vertex < sites.count; vertex += 3) low = Math.min(low, sites.getY(vertex));
    return low;
  };
  const flat = top - lowest(hinges) < FLAT_CROWN * specimen.stats.height;
  const anchors = flat ? specimen.foliage.getAttribute('position') : hinges;
  const floor = lowest(anchors);
  const span = top - floor;
  if (!(span > 0.05)) return null;
  const tip = [wood.getX(peak), wood.getZ(peak)] as const;
  const axis = (height: number) => [(tip[0] * height) / top, (tip[1] * height) / top] as const;

  const reach = new Float32Array(BANDS * SECTORS);
  const bend = new Float32Array(BANDS * SECTORS);
  const outermost = new Int32Array(BANDS * SECTORS).fill(-1);
  for (let vertex = 0; vertex < anchors.count; vertex += 3) {
    const height = anchors.getY(vertex);
    const [axisX, axisZ] = axis(height);
    const dx = anchors.getX(vertex) - axisX;
    const dz = anchors.getZ(vertex) - axisZ;
    const band = Math.min(BANDS - 1, Math.floor(((height - floor) / span) * BANDS));
    const sector = Math.floor((((Math.atan2(dz, dx) + TAU) % TAU) / TAU) * SECTORS) % SECTORS;
    const bin = band * SECTORS + sector;
    const distance = Math.hypot(dx, dz);
    if (distance <= reach[bin]) continue;
    reach[bin] = distance;
    bend[bin] = bends.getX(vertex);
    outermost[bin] = vertex;
  }

  const tips: CrownTip[] = [];
  const filled = new Uint8Array(BANDS * SECTORS);
  outermost.forEach((vertex, bin) => {
    if (vertex < 0) return;
    filled[bin] = 1;
    tips.push({ x: anchors.getX(vertex), y: anchors.getY(vertex), z: anchors.getZ(vertex), flex: bend[bin] });
  });
  const density = Float32Array.from({ length: BANDS }, (_, band) => filled.subarray(band * SECTORS, (band + 1) * SECTORS).reduce((sum, value) => sum + value, 0) / SECTORS);
  const skirt = density.findIndex((share) => share >= Math.max(...density) * SKIRT_SHARE);
  fillGaps(reach, filled, 0.85);
  fillGaps(bend, filled, 1);
  const shell = soften(soften(reach));
  const give = soften(bend);

  const sample = (field: Float32Array, height: number, angle: number) => {
    const row = Math.min(BANDS - 1, Math.max(0, ((height - floor) / span) * BANDS - 0.5));
    const column = ((((angle % TAU) + TAU) % TAU) / TAU) * SECTORS - 0.5 + SECTORS;
    const low = Math.floor(row);
    const high = Math.min(BANDS - 1, low + 1);
    const west = Math.floor(column) % SECTORS;
    const east = (west + 1) % SECTORS;
    const up = row - low;
    const across = column - Math.floor(column);
    const lower = field[low * SECTORS + west] * (1 - across) + field[low * SECTORS + east] * across;
    const upper = field[high * SECTORS + west] * (1 - across) + field[high * SECTORS + east] * across;
    return lower * (1 - up) + upper * up;
  };

  return {
    floor,
    top,
    span,
    tip,
    tipFlex: woodBends ? woodBends.getX(peak) : 1,
    tips,
    axis,
    radius: (height, angle) => sample(shell, height, angle),
    flex: (height, angle) => sample(give, height, angle),
    skirt: floor + (Math.max(0, skirt) / BANDS) * span,
  };
}
