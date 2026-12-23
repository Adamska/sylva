const RANGE_DEG = 22;
const tilt = { x: 0, y: 0, base: null as { beta: number; gamma: number } | null };
let listening = false;

interface OrientationPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

function onOrientation(event: DeviceOrientationEvent): void {
  if (event.beta === null || event.gamma === null) return;
  tilt.base ??= { beta: event.beta, gamma: event.gamma };
  tilt.x = Math.max(-1, Math.min(1, (event.gamma - tilt.base.gamma) / RANGE_DEG));
  tilt.y = Math.max(-1, Math.min(1, (event.beta - tilt.base.beta) / RANGE_DEG));
}

export function listenForTilt(): void {
  if (listening || typeof DeviceOrientationEvent === 'undefined' || !window.matchMedia('(pointer: coarse)').matches) return;
  listening = true;
  const gate = (DeviceOrientationEvent as unknown as OrientationPermission).requestPermission;
  const start = () => window.addEventListener('deviceorientation', onOrientation);
  if (!gate) {
    start();
    return;
  }
  const ask = () => {
    window.removeEventListener('pointerup', ask);
    void gate().then((answer) => (answer === 'granted' ? start() : undefined), () => undefined);
  };
  window.addEventListener('pointerup', ask);
}

export function currentTilt(): Readonly<{ x: number; y: number }> {
  return tilt;
}
