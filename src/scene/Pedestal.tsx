'use client';

import { Environment, Lightformer } from '@react-three/drei';
import { useEffect, useMemo } from 'react';
import { CanvasTexture, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three';
import { createRng } from '@/engine/random';
import { FLOOR_LEVEL } from '@/engine/stage';
import { useBotanyStore } from '@/store/useBotanyStore';
import { FloorMirror } from './FloorMirror';
import type { MoodPreset } from './moods';
import { AMBIENCE_GROUP } from './studioBridge';
import { Terrain } from './Terrain';
import { Vessel } from './Vessel';

const PEDESTAL_SEGMENTS = 128;
const POLISH = 2.2;
const GROVE_POLISH = 0.8;
const BASE_TIERS = 3;

const TIERS: readonly { top: number; bottom: number; height: number; y: number }[] = [
  { top: 0.62, bottom: 0.64, height: 0.035, y: -0.0175 },
  { top: 0.98, bottom: 1.0, height: 0.035, y: -0.0525 },
  { top: 1.32, bottom: 1.34, height: 0.035, y: -0.0875 },
  { top: 1.62, bottom: 1.66, height: 0.1, y: -0.155 },
  { top: 1.5, bottom: 1.5, height: 0.26, y: -0.335 },
  { top: 1.72, bottom: 1.76, height: 0.1, y: -0.515 },
];

const INLAYS = [
  { radius: 1.33, y: -0.069 },
  { radius: 1.635, y: -0.104 },
] as const;

function createRadialTexture(plateau: number): CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d');
  if (context) {
    const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(plateau, '#ffffff');
    gradient.addColorStop(plateau + (1 - plateau) * 0.5, '#3c3c3c');
    gradient.addColorStop(1, '#000000');
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function createSpeckleTexture(low: number, high: number): CanvasTexture {
  const size = 256;
  const rng = createRng(7741);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d');
  if (context) {
    const image = context.createImageData(size, size);
    for (let pixel = 0; pixel < size * size; pixel++) {
      const fleck = rng() ** 3;
      const value = Math.round(255 * (low + (high - low) * (0.5 * rng() + 0.5 * fleck)));
      image.data.set([value, value, value, 255], pixel * 4);
    }
    context.putImageData(image, 0, 0);
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(5, 5);
  return texture;
}

export function Pedestal({ mood }: { mood: MoodPreset }) {
  const grove = useBotanyStore((state) => state.grove);
  const vessel = useBotanyStore((state) => state.stage.vessel);
  const mirrored = useBotanyStore((state) => state.quality === 'full');
  const tiers = vessel === 'pot' ? [] : vessel === 'tray' ? TIERS.slice(BASE_TIERS) : TIERS;
  const inlays = vessel === 'pot' ? [] : vessel === 'tray' ? INLAYS.slice(1) : INLAYS;
  const assets = useMemo(() => {
    const grain = createSpeckleTexture(0.55, 1);
    const polish = createSpeckleTexture(0.5, 0.82);
    grain.colorSpace = SRGBColorSpace;
    return {
      grain,
      polish,
      stone: new MeshStandardMaterial({ color: '#1f2024', map: grain, roughness: 1, roughnessMap: polish, metalness: 0, envMapIntensity: 0.3 }),
      inlay: new MeshStandardMaterial({ color: '#c8a064', roughness: 0.24, metalness: 1, envMapIntensity: 1.6 }),
      floor: new MeshStandardMaterial({ color: '#07080a', roughness: 0.82, metalness: 0, transparent: true, envMapIntensity: 0.05 }),
      floorFade: createRadialTexture(0.3),
    };
  }, []);

  useEffect(() => {
    assets.floor.alphaMap = assets.floorFade;
    return () => Object.values(assets).forEach((asset) => asset.dispose());
  }, [assets]);
  useEffect(() => {
    assets.inlay.emissive.set(mood.rimColor).multiplyScalar(0.05);
  }, [assets, mood]);

  return (
    <group>
      <Environment key={mood.label} resolution={128} frames={1}>
        <color attach="background" args={[mood.groundColor]} />
        <Lightformer form="rect" color={mood.keyColor} intensity={mood.keyIntensity * 2.4} position={mood.keyPosition} scale={[7, 7, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" color={mood.backColor} intensity={mood.backIntensity * 0.9} position={mood.backPosition} scale={[9, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" color={mood.skyColor} intensity={3} position={[0, 9, 0]} scale={9} target={[0, 0, 0]} />
      </Environment>
      {tiers.map((tier) => (
        <mesh key={tier.y} position={[0, tier.y, 0]} material={assets.stone} castShadow receiveShadow>
          <cylinderGeometry args={[tier.top, tier.bottom, tier.height, PEDESTAL_SEGMENTS]} />
        </mesh>
      ))}
      {inlays.map((inlay) => (
        <mesh key={inlay.radius} position={[0, inlay.y, 0]} rotation={[Math.PI / 2, 0, 0]} material={assets.inlay}>
          <torusGeometry args={[inlay.radius, 0.008, 10, 200]} />
        </mesh>
      ))}
      <Vessel kind={vessel} floor={FLOOR_LEVEL} grain={assets.grain} polish={assets.polish} />
      <Terrain />
      <mesh name={AMBIENCE_GROUP} position={[0, FLOOR_LEVEL, 0]} rotation={[-Math.PI / 2, 0, 0]} material={assets.floor} receiveShadow>
        <circleGeometry args={[24, 96]} />
      </mesh>
      {mirrored && <FloorMirror level={FLOOR_LEVEL} polish={mood.exposure * (grove ? GROVE_POLISH : POLISH)} />}
    </group>
  );
}
