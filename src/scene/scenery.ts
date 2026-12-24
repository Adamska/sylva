import type { BotanyState } from '@/store/useBotanyStore';
import { isFestive } from '@/types/botany';

export const isWinter = (state: BotanyState): boolean => state.winter ?? isFestive(state.species.form);

type Phase = 'open' | 'asked' | 'shut' | 'parting';

const LONGEST_SHUT = 1.6;
const SETTLE_FRAMES = 3;

class Curtain {
  phase: Phase = 'open';
  busy = false;
  private seconds = 0;
  private frames = 0;

  get covers(): boolean {
    return this.phase === 'shut';
  }

  close(): boolean {
    if (this.phase === 'open' || this.phase === 'parting') this.phase = 'asked';
    return this.phase === 'shut';
  }

  shut(): void {
    Object.assign(this, { phase: 'shut', seconds: 0, frames: 0 });
  }

  wait(delta: number): void {
    this.seconds += delta;
    this.frames = this.busy ? 0 : this.frames + 1;
    if (this.frames > SETTLE_FRAMES || this.seconds > LONGEST_SHUT) this.phase = 'parting';
  }
}

export const curtain = new Curtain();
