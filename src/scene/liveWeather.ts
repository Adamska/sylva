import type { Weather } from '@/store/studioSlice';

const SETTLE_SECONDS = 1.6;
const LEVELS: Record<Weather, { damp: number; dew: number; rain: number; frost: number }> = {
  clear: { damp: 0, dew: 0, rain: 0, frost: 0 },
  dew: { damp: 0.25, dew: 1, rain: 0, frost: 0 },
  rain: { damp: 1, dew: 0.8, rain: 1, frost: 0 },
  frost: { damp: 0, dew: 0, rain: 0, frost: 1 },
};

export const liveWeather = { ...LEVELS.clear };

export function stepWeather(weather: Weather, delta: number): void {
  const blend = 1 - Math.exp(-delta / SETTLE_SECONDS);
  const goal = LEVELS[weather];
  liveWeather.damp += (goal.damp - liveWeather.damp) * blend;
  liveWeather.dew += (goal.dew - liveWeather.dew) * blend;
  liveWeather.rain += (goal.rain - liveWeather.rain) * blend;
  liveWeather.frost += (goal.frost - liveWeather.frost) * blend;
}
