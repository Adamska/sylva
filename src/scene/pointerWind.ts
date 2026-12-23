import type { RootState } from '@react-three/fiber';
import { Vector2, Vector3, type Camera } from 'three';
import type { SpecimenUniforms } from './specimenMaterials';
import { studio } from './studioBridge';

const STIFFNESS = 40;
const DAMPING = 9;
const FULL_SPEED = 6;
const STIR_RATE = 6;
const GRAB_GAIN = 1.6;
const GRAB_REACH = 3;
const SHAKE_SPEED = 4.5;
const SHAKE_FADE = 0.9;
const FOCUS = new Vector3(0, 2, 0);

export interface PointerWind {
  update: (state: RootState, uniforms: SpecimenUniforms, step: number) => void;
  dispose: () => void;
}

export function createPointerWind(): PointerWind {
  const ray = new Vector3();
  const forward = new Vector3();
  const point = new Vector3();
  const previous = new Vector3();
  const drive = new Vector3();
  const velocity = new Vector3();
  const toFocus = new Vector3();
  const last = new Vector2();
  const hold = { point: new Vector3(), ray: new Vector3(), origin: new Vector3(), active: false, fresh: false };
  let surface: HTMLElement | null = null;
  let tracked = false;
  let pressed = false;

  const press = (event: PointerEvent) => {
    pressed = true;
    if (!event.shiftKey || event.button !== 0) return;
    event.stopImmediatePropagation();
    Object.assign(hold, { active: true, fresh: true });
  };
  const release = () => {
    pressed = false;
    hold.active = false;
  };
  const locate = (camera: Camera, x: number, y: number, target: Vector3) => {
    ray.set(x, y, 0.5).unproject(camera).sub(camera.position).normalize();
    const depth = toFocus.copy(FOCUS).sub(camera.position).dot(forward) / Math.max(0.2, ray.dot(forward));
    target.copy(camera.position).addScaledVector(ray, depth);
  };

  return {
    update: ({ camera, pointer, gl }, uniforms, step) => {
      if (!surface) {
        surface = gl.domElement;
        surface.addEventListener('pointerdown', press, { capture: true });
        window.addEventListener('pointerup', release);
        window.addEventListener('pointercancel', release);
      }
      camera.getWorldDirection(forward);
      locate(camera, tracked ? last.x : pointer.x, tracked ? last.y : pointer.y, previous);
      locate(camera, pointer.x, pointer.y, point);
      last.copy(pointer);
      tracked = true;

      const speed = step > 0 ? previous.distanceTo(point) / step : 0;
      let stir = 0;
      drive.set(0, 0, 0);
      if (hold.active) {
        if (hold.fresh) {
          hold.point.copy(point);
          hold.ray.copy(ray);
          hold.origin.copy(camera.position);
          hold.fresh = false;
        }
        drive.copy(point).sub(hold.point).multiplyScalar(GRAB_GAIN).clampLength(0, GRAB_REACH);
        stir = Math.min(1, speed / FULL_SPEED);
      } else if (!pressed && speed > 0) {
        const nearTrunk = Math.hypot(point.x, point.z) < 2.2 && point.y > -0.2 && point.y < 5;
        if (nearTrunk && speed > SHAKE_SPEED) studio.shake = Math.min(1, studio.shake + step * 2.5);
        stir = Math.min(1, speed / FULL_SPEED);
        drive.copy(point).sub(previous).multiplyScalar(stir / (speed * step));
      }
      studio.shake *= Math.max(0, 1 - SHAKE_FADE * step);

      const push = uniforms.uTouchPush.value;
      velocity.addScaledVector(drive.sub(push), STIFFNESS * step).multiplyScalar(Math.max(0, 1 - DAMPING * step));
      push.addScaledVector(velocity, step);
      uniforms.uTouchStir.value += (stir - uniforms.uTouchStir.value) * Math.min(1, STIR_RATE * step);
      uniforms.uTouchOrigin.value.copy(hold.active ? hold.origin : camera.position);
      uniforms.uTouchRay.value.copy(hold.active ? hold.ray : ray);
    },
    dispose: () => {
      surface?.removeEventListener('pointerdown', press, { capture: true });
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
    },
  };
}
