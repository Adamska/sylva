import { DataTexture, FloatType, NearestFilter, RGBAFormat } from 'three';
import { LIMB_CAPACITY, LIMB_STRIDE } from '@/engine/limbPlan';
import type { PlantForm } from '@/types/botany';
import { FULL_WIND, windAt, type Gusts } from './gust';
import type { SpecimenUniforms } from './specimenUniforms';
import { traitLimbs, type LimbTraits } from './windTraits';

const PLOTS = 5;
const REFERENCE = 8;
const LONGEST_STEP = 0.1;
const LEAST_TURN = 0.55;
const AERODYNAMIC = 0.05;
const TAU = Math.PI * 2;

export const BLANK_FIELD = new DataTexture(new Float32Array(4), 1, 1, RGBAFormat, FloatType);
BLANK_FIELD.needsUpdate = true;

export interface Seat {
  x: number;
  z: number;
  turn: number;
}

interface Plot extends LimbTraits {
  table: Float32Array;
  angle: Float32Array;
  speed: Float32Array;
  seat: Seat;
}

const createField = (rows: number) => {
  const texture = new DataTexture(new Float32Array(LIMB_CAPACITY * rows * 4), LIMB_CAPACITY, rows, RGBAFormat, FloatType);
  texture.minFilter = texture.magFilter = NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
};

export interface WindField {
  plant: (plot: number, table: Float32Array | null, form: PlantForm, height: number, seat: Seat) => void;
  blow: (delta: number, gusts: Gusts, heading: number) => void;
  dispose: () => void;
}

export function createWindField(uniforms: SpecimenUniforms): WindField {
  const limbs = createField(PLOTS * 2);
  const bend = createField(PLOTS);
  const plots: (Plot | null)[] = Array.from({ length: PLOTS }, () => null);

  const swing = (plot: Plot, target: Float32Array, base: number, step: number, gusts: Gusts, heading: number) => {
    const { table, angle, speed, metre, seat, pace, damping, limit, vogel } = plot;
    const cos = Math.cos(heading);
    const sin = Math.sin(heading);
    const localCos = Math.cos(heading + seat.turn);
    const localSin = Math.sin(heading + seat.turn);
    const ahead = (seat.x * cos + seat.z * sin) * metre;
    const aside = (seat.z * cos - seat.x * sin) * metre;
    for (let limb = 0; limb < plot.count; limb++) {
      const o = limb * LIMB_STRIDE;
      const a = limb * 3;
      const half = table[o + 6] * 0.6;
      const dx = table[o + 3];
      const dy = table[o + 4];
      const dz = table[o + 5];
      const px = (table[o] + dx * half) * metre;
      const pz = (table[o + 2] + dz * half) * metre;
      const omega = pace[limb];
      const flow = windAt(gusts, ahead + px * localCos + pz * localSin, aside + pz * localCos - px * localSin, (table[o + 1] + dy * half) * metre, (limb * 0.618) % 1, omega / TAU);
      const lx = flow[0] * localCos - flow[1] * localSin;
      const fy = flow[2];
      const lz = flow[0] * localSin + flow[1] * localCos;
      const strength = Math.sqrt(lx * lx + fy * fy + lz * lz);
      const push = strength > 1e-4 ? (plot.yield[limb] * (strength / REFERENCE) ** vogel) / strength : 0;

      const ax = angle[a];
      const ay = angle[a + 1];
      const az = angle[a + 2];
      const bx = dx + ay * dz - az * dy;
      const by = dy + az * dx - ax * dz;
      const bz = dz + ax * dy - ay * dx;
      const span = push / (Math.sqrt(bx * bx + by * by + bz * bz) || 1);
      const tx = (by * lz - bz * fy) * span;
      const ty = (bz * lx - bx * lz) * span * LEAST_TURN;
      const tz = (bx * fy - by * lx) * span;
      const ease = 1 / (1 + Math.sqrt(tx * tx + ty * ty + tz * tz) / limit[limb]);

      const drag = omega * Math.min(0.6, damping[limb] + AERODYNAMIC * (strength / REFERENCE));
      const beat = Math.sqrt(omega * omega - drag * drag);
      const decay = Math.exp(-drag * step);
      const c = Math.cos(beat * step);
      const s = Math.sin(beat * step) / beat;
      const t = (base + limb) * 4;
      for (let axis = 0; axis < 3; axis++) {
        const aim = (axis === 0 ? tx : axis === 1 ? ty : tz) * ease;
        const gap = angle[a + axis] - aim;
        const rate = speed[a + axis];
        target[t + axis] = angle[a + axis] = aim + decay * (gap * (c + drag * s) + rate * s);
        speed[a + axis] = decay * (rate * (c - drag * s) - gap * omega * omega * s);
      }
      target[t + 3] = strength;
    }
  };

  return {
    plant: (index, table, form, height, seat) => {
      if (!table) {
        plots[index] = null;
        return;
      }
      const traits = traitLimbs(table, form, height);
      plots[index] = { ...traits, table, seat, angle: new Float32Array(traits.count * 3), speed: new Float32Array(traits.count * 3) };
      const texels = limbs.image.data as Float32Array;
      for (let limb = 0; limb < traits.count; limb++) {
        const o = limb * LIMB_STRIDE;
        const joint = (index * 2 * LIMB_CAPACITY + limb) * 4;
        texels.set([table[o], table[o + 1], table[o + 2], 1 / table[o + 6]], joint);
        texels[joint + LIMB_CAPACITY * 4] = table[o + 8] < 0 ? -1 : index * LIMB_CAPACITY + table[o + 8];
      }
      limbs.needsUpdate = true;
    },
    blow: (delta, gusts, heading) => {
      const target = bend.image.data as Float32Array;
      const step = Math.min(delta, LONGEST_STEP);
      plots.forEach((plot, index) => plot && swing(plot, target, index * LIMB_CAPACITY, step, gusts, heading));
      bend.needsUpdate = true;
      uniforms.uLimbs.value = limbs;
      uniforms.uBend.value = bend;
      uniforms.uAlive.value = 1;
    },
    dispose: () => {
      limbs.dispose();
      bend.dispose();
    },
  };
}

