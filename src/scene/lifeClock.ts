import type { LifeSettings } from '@/store/studioSlice';
import { useBotanyStore } from '@/store/useBotanyStore';
import { isFestive } from '@/types/botany';

const YEAR_SECONDS = 60;
const GROWTH_SECONDS = 14;
const FESTIVE_SEASON = 0.27;

const show = { year: null as number | null, growth: null as number | null };
const life: LifeSettings = { age: 1, season: 0.27 };

export function playGrowth(): void {
  show.growth = 0;
  useBotanyStore.getState().setGrowing(true);
}

function settle(age: number): void {
  const state = useBotanyStore.getState();
  show.growth = null;
  if (state.life.age !== age) state.setLife({ age });
  state.setGrowing(false);
}

export function stopGrowth(): void {
  const reached = growthProgress();
  if (reached !== null) settle(Math.round(reached * 100) / 100);
}

export function growthProgress(): number | null {
  return show.growth === null ? null : show.growth * show.growth * (3 - 2 * show.growth);
}

export function stepLife(delta: number): void {
  const state = useBotanyStore.getState();
  show.year = state.presenting ? ((show.year ?? state.life.season) + delta / YEAR_SECONDS) % 1 : null;
  if (show.growth !== null) {
    show.growth += delta / GROWTH_SECONDS;
    if (show.growth >= 1) settle(1);
  }
  life.season = isFestive(state.species.form) ? FESTIVE_SEASON : (show.year ?? state.life.season);
  life.age = growthProgress() ?? state.life.age;
}

export function currentLife(): Readonly<LifeSettings> {
  return life;
}
