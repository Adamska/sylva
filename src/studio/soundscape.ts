import { useBotanyStore } from '@/store/useBotanyStore';
import type { LightingMood } from '@/types/botany';

interface Rig {
  context: AudioContext;
  master: GainNode;
  wind: GainNode;
  windTone: BiquadFilterNode;
  rustle: GainNode;
  crickets: GainNode;
  timer: ReturnType<typeof setInterval>;
}

const TICK_MS = 120;
const LEVEL = 0.8;
const NIGHT: ReadonlySet<LightingMood> = new Set(['moonlit', 'abyssal']);
const BIRDSONG: ReadonlySet<LightingMood> = new Set(['dawn', 'goldenHour']);
let rig: Rig | null = null;

function createNoise(context: AudioContext): AudioBufferSourceNode {
  const buffer = context.createBuffer(2, context.sampleRate * 4, context.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = buffer.getChannelData(channel);
    let held = 0;
    for (let index = 0; index < samples.length; index++) {
      held = held * 0.6 + (Math.random() * 2 - 1) * 0.4;
      samples[index] = held;
    }
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

function chirp(context: AudioContext, output: AudioNode): void {
  const notes = 2 + Math.floor(Math.random() * 3);
  const pitch = 2300 + Math.random() * 1500;
  for (let note = 0; note < notes; note++) {
    const start = context.currentTime + note * (0.11 + Math.random() * 0.05);
    const voice = context.createOscillator();
    const envelope = context.createGain();
    voice.frequency.setValueAtTime(pitch * (0.9 + 0.2 * Math.random()), start);
    voice.frequency.exponentialRampToValueAtTime(pitch * (1.15 + 0.3 * Math.random()), start + 0.06);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(0.035, start + 0.015);
    envelope.gain.exponentialRampToValueAtTime(0.0004, start + 0.09);
    voice.connect(envelope).connect(output);
    voice.start(start);
    voice.stop(start + 0.1);
  }
}

function tick(): void {
  if (!rig) return;
  const { wind, species, catalogOpen } = useBotanyStore.getState();
  const { context } = rig;
  const now = context.currentTime;
  const gust = 0.55 + 0.45 * Math.sin(now * 0.37 * wind.speed) * Math.sin(now * 0.13 * wind.speed + 1.1);
  const force = catalogOpen ? 0 : wind.strength * gust;
  rig.wind.gain.setTargetAtTime(0.04 + 0.26 * force, now, 0.4);
  rig.windTone.frequency.setTargetAtTime(210 + 480 * force, now, 0.5);
  rig.rustle.gain.setTargetAtTime(0.01 + 0.1 * force * force, now, 0.25);
  rig.crickets.gain.setTargetAtTime(NIGHT.has(species.mood) && !catalogOpen ? 0.03 : 0, now, 0.8);
  if (BIRDSONG.has(species.mood) && !catalogOpen && Math.random() < TICK_MS / 5200) chirp(context, rig.master);
}

function build(): Rig {
  const context = new AudioContext();
  const master = context.createGain();
  const wind = context.createGain();
  const rustle = context.createGain();
  const crickets = context.createGain();
  const trill = context.createGain();
  const windTone = context.createBiquadFilter();
  const leafBand = context.createBiquadFilter();
  const noise = createNoise(context);
  const song = context.createOscillator();
  const pulse = context.createOscillator();

  master.gain.value = 0;
  wind.gain.value = rustle.gain.value = crickets.gain.value = trill.gain.value = 0;
  windTone.type = 'lowpass';
  windTone.frequency.value = 300;
  leafBand.type = 'bandpass';
  leafBand.frequency.value = 4200;
  leafBand.Q.value = 0.5;
  song.frequency.value = 4500;
  pulse.type = 'square';
  pulse.frequency.value = 31;

  noise.connect(windTone).connect(wind).connect(master);
  noise.connect(leafBand).connect(rustle).connect(master);
  pulse.connect(trill.gain);
  song.connect(trill).connect(crickets).connect(master);
  master.connect(context.destination);
  [noise, song, pulse].forEach((source) => source.start());
  return { context, master, wind, windTone, rustle, crickets, timer: setInterval(tick, TICK_MS) };
}

export function setSoundscape(on: boolean): void {
  if (typeof AudioContext === 'undefined') return;
  if (on) {
    rig ??= build();
    void rig.context.resume();
    rig.master.gain.setTargetAtTime(LEVEL, rig.context.currentTime, 0.6);
  } else if (rig) {
    rig.master.gain.setTargetAtTime(0, rig.context.currentTime, 0.25);
  }
}

export function toggleSound(): void {
  const { stage, setStage } = useBotanyStore.getState();
  setStage({ sound: !stage.sound });
  setSoundscape(!stage.sound);
}
