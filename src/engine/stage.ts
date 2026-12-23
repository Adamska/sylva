export const STAGE_ENVELOPE = { height: 4.6, spread: 2.7 } as const;
export const FLOOR_LEVEL = -0.565;
export const MOUND = { radius: 0.6, crest: 0.05 } as const;

export function fitScale(stats: { height: number; spread: number }): number {
  return Math.min(1, STAGE_ENVELOPE.height / stats.height, STAGE_ENVELOPE.spread / stats.spread);
}

export function moundHeight(distance: number): number {
  const reach = Math.min(1, (distance * distance) / (MOUND.radius * MOUND.radius));
  return MOUND.crest * (1 - reach) ** 1.5;
}
