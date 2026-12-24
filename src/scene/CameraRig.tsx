'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { MathUtils, PerspectiveCamera, Vector3 } from 'three';
import type { OrbitControls } from 'three-stdlib';
import { useBotanyStore } from '@/store/useBotanyStore';
import { fitScale } from '@/engine/stage';
import { GROVE_REACH } from './Grove';
import { currentTilt } from './gyroParallax';
import { growthProgress } from './lifeClock';
import { isWinter } from './scenery';
import { studio } from './studioBridge';

export const INSPECTOR_BREAKPOINT = 1024;
export const INSPECTOR_SHIFT = 156;
const BASE_FOV = 30;
const FESTIVE_FOV = 38;
const FESTIVE_POLAR = 1.535;
const FESTIVE_RAISE = 0.035;
const MAX_FOV = 58;
const REFRAME_THRESHOLD = 0.12;
const PLINTH_DEPTH = 1.3;
const FLOOR_SHARE = 0.2;
const SHOT_SECONDS = 10;
const TILT_SWING = 0.16;
const LONGEST_STEP = 0.034;
const SHOTS = [
  { zoom: 1, lift: 1, polar: 1.32 },
  { zoom: 0.44, lift: 0.4, polar: 1.5 },
  { zoom: 0.5, lift: 1.45, polar: 1.12 },
  { zoom: 0.85, lift: 1.1, polar: 0.86 },
] as const;
const offset = new Vector3();

export function CameraRig() {
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const size = useThree((state) => state.size);
  const controls = useThree((state) => state.controls) as OrbitControls | null;
  const stats = useBotanyStore((state) => state.stats);
  const grove = useBotanyStore((state) => state.grove);
  const growthCycle = useBotanyStore((state) => state.growthCycle);
  const presenting = useBotanyStore((state) => state.presenting);
  const festive = useBotanyStore(isWinter);
  const goal = useRef({ distance: 0, height: 2, framed: 0, cycle: -1, active: false, directed: 0, polar: 0, tiltX: 0, tiltY: 0 });

  useEffect(() => {
    Object.assign(studio, { gl, scene, camera, controls });
    if (!controls) return;
    controls.target.set(0, goal.current.height, 0);
    const release = () => {
      goal.current.active = false;
      goal.current.polar = 0;
    };
    controls.addEventListener('start', release);
    return () => {
      controls.removeEventListener('start', release);
      Object.assign(studio, { gl: null, scene: null, camera: null, controls: null });
    };
  }, [gl, scene, camera, controls]);

  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const shift = size.width >= INSPECTOR_BREAKPOINT && !presenting ? INSPECTOR_SHIFT : 0;
    const widest = festive ? FESTIVE_FOV : BASE_FOV;
    const fitted = MathUtils.radToDeg(2 * Math.atan((Math.tan(MathUtils.degToRad(widest / 2)) * 1.25) / (size.width / size.height)));
    camera.fov = MathUtils.clamp(fitted, widest, MAX_FOV);
    const raise = festive && !presenting ? size.height * FESTIVE_RAISE : 0;
    camera.setViewOffset(size.width, size.height, shift, raise, size.width, size.height);
    return () => camera.clearViewOffset();
  }, [camera, size, presenting, festive]);

  useEffect(() => {
    if (!stats || !(camera instanceof PerspectiveCamera)) return;
    const scale = fitScale(stats);
    const halfTangent = Math.tan(MathUtils.degToRad(camera.fov / 2));
    const usableAspect = Math.max(0.4, (size.width - (size.width >= INSPECTOR_BREAKPOINT ? INSPECTOR_SHIFT * 2 : 0)) / size.height);
    const halfHeight = (stats.height * scale + PLINTH_DEPTH) / 2;
    const halfWidth = grove ? GROVE_REACH : stats.spread * scale + 0.5;
    const distance = Math.max(halfHeight / halfTangent, halfWidth / (halfTangent * usableAspect)) * (festive ? 1.1 : 1.12) + halfWidth * 0.4 * (festive ? 0 : 1);
    const current = goal.current;
    const moved = Math.abs(distance - current.framed) / Math.max(1, current.framed) > REFRAME_THRESHOLD;
    current.height = (stats.height * scale) / 2 - FLOOR_SHARE;
    if (moved || current.cycle !== growthCycle) {
      Object.assign(current, { distance, framed: distance, cycle: growthCycle, active: true, polar: festive ? FESTIVE_POLAR : 0 });
    }
  }, [stats, grove, growthCycle, camera, size, festive]);

  useFrame((_, elapsed) => {
    if (!controls) return;
    const delta = Math.min(elapsed, LONGEST_STEP);
    const current = goal.current;
    const growth = growthProgress();
    const staged = growth !== null || useBotanyStore.getState().presenting;
    const shot = growth !== null ? { zoom: 0.42 + 0.58 * growth, lift: 0.3 + 0.7 * growth, polar: 1.46 - 0.14 * growth } : SHOTS[Math.floor(current.directed / SHOT_SECONDS) % SHOTS.length];
    const ease = Math.min(1, delta * (staged ? 0.9 : 2.4));
    if (staged && current.framed > 0) {
      current.distance = current.framed * shot.zoom;
      current.active = true;
      controls.setPolarAngle(controls.getPolarAngle() + (shot.polar - controls.getPolarAngle()) * ease);
    } else if (current.directed > 0) {
      Object.assign(current, { distance: current.framed, active: true });
    }
    current.directed = staged ? current.directed + delta : 0;
    controls.target.y += (current.height * (staged ? shot.lift : 1) - controls.target.y) * ease;

    if (current.polar > 0 && !staged) {
      const gap = current.polar - controls.getPolarAngle();
      controls.setPolarAngle(controls.getPolarAngle() + gap * ease);
      if (Math.abs(gap) < 0.002) current.polar = 0;
    }
    if (current.active) {
      offset.copy(camera.position).sub(controls.target);
      const radius = offset.length();
      const next = radius + (current.distance - radius) * ease;
      camera.position.copy(controls.target).addScaledVector(offset, next / radius);
      if (Math.abs(current.distance - next) < 0.01) current.active = false;
    }

    const tilt = currentTilt();
    if (tilt.x !== current.tiltX || tilt.y !== current.tiltY) {
      controls.setAzimuthalAngle(controls.getAzimuthalAngle() + (tilt.x - current.tiltX) * TILT_SWING);
      controls.setPolarAngle(controls.getPolarAngle() - (tilt.y - current.tiltY) * TILT_SWING * 0.5);
      Object.assign(current, { tiltX: tilt.x, tiltY: tilt.y });
    }

    const turntable = studio.turntable;
    if (turntable) {
      controls.setAzimuthalAngle(controls.getAzimuthalAngle() + (Math.PI * 2 * elapsed) / turntable.seconds);
      turntable.elapsed += elapsed;
    }
  });

  return null;
}
