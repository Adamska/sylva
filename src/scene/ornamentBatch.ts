export const FINISH = { gloss: 0, satin: 1, glitter: 2, bulb: 3, star: 4, wire: 5 } as const;

export type Finish = (typeof FINISH)[keyof typeof FINISH];
export type Rgb = readonly [number, number, number];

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
