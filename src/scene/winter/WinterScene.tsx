'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BufferAttribute, BufferGeometry, CylinderGeometry, PerspectiveCamera, type Group } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createRng } from '@/engine/random';
import { FLOOR_LEVEL } from '@/engine/stage';
import { useBotanyStore } from '@/store/useBotanyStore';
import { FloorMirror } from '../FloorMirror';
import { windForce } from '../gust';
import { liveMood } from '../liveMood';
import { curtain } from '../scenery';
import { AMBIENCE_GROUP } from '../studioBridge';
import { warmUp } from '../warmUp';
import { createGifts } from './giftKit';
import { createSnowHill } from './snowHill';
import { createLakeMaterial, createWinterMaterials } from './winterMaterials';
import { createWinterSky } from './winterSky';
import { applyWinterMood, winterUniforms } from './winterUniforms';

const BEHIND_ALL = 4;
const FLAKES = 3400;
const LITE_FLAKES = 1400;
const LAKE_REACH = 168;
const MIRROR_SHARE = 0.34;
const BEFORE_MIRROR = 0.25;
const DEG_TO_RAD = Math.PI / 180;
const MIST_BANKS = [[7, 0.75], [12, 1.15], [21, 1.9], [38, 3]] as const;

function createFlakes(count: number): BufferGeometry {
  const rng = createRng(1224);
  const seeds = Float32Array.from({ length: count * 4 }, () => rng());
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute('aSeed', new BufferAttribute(seeds, 4));
  return geometry;
}

function createMist(): BufferGeometry {
  const banks = MIST_BANKS.map(([reach, height]) => new CylinderGeometry(reach, reach, height, 72, 1, true).translate(0, FLOOR_LEVEL + height / 2, 0));
  const mist = mergeGeometries(banks);
  banks.forEach((bank) => bank.dispose());
  return mist;
}

export function WinterScene() {
  const lite = useBotanyStore((state) => state.quality === 'lite');
  const pixelRatio = useThree((state) => state.viewport.dpr);
  const height = useThree((state) => state.size.height);
  const { gl: renderer, scene, camera: eye } = useThree();
  const stage = useRef<Group>(null);
  const materials = useMemo(createWinterMaterials, []);
  const shapes = useMemo(() => ({ hill: createSnowHill(), gifts: createGifts(), mist: createMist(), flakes: createFlakes(lite ? LITE_FLAKES : FLAKES) }), [lite]);
  const plainLake = useMemo(() => createLakeMaterial(null), []);
  const [shown, setShown] = useState(false);
  const [modestSky, setModestSky] = useState(lite);
  if (!shown && modestSky !== lite) setModestSky(lite);
  const sky = useMemo(() => createWinterSky(modestSky), [modestSky]);

  useEffect(() => () => [...Object.values(materials), plainLake].forEach((material) => material.dispose()), [materials, plainLake]);
  useEffect(() => () => Object.values(shapes).forEach((shape) => shape.dispose()), [shapes]);
  useEffect(() => () => sky.dispose(), [sky]);
  useEffect(() => {
    const group = stage.current;
    if (!group) return;
    let current = true;
    group.visible = false;
    void Promise.all([warmUp(renderer, sky.passes, eye, scene), warmUp(renderer, group, eye, scene)]).then(() => {
      if (!current) return;
      group.visible = true;
      curtain.busy = false;
      setShown(true);
    });
    return () => {
      current = false;
    };
  }, [sky, renderer, scene, eye]);

  useFrame(({ gl, camera, clock }, delta) => {
    if (!stage.current?.visible) return;
    const { wind } = useBotanyStore.getState();
    const heading = wind.headingDeg * DEG_TO_RAD;
    const span = camera instanceof PerspectiveCamera ? 2 * Math.tan((camera.fov * DEG_TO_RAD) / 2) : 1;
    const pixels = height * pixelRatio;
    applyWinterMood(liveMood);
    winterUniforms.uTime.value = clock.elapsedTime;
    winterUniforms.uPixelAngle.value = span / pixels;
    winterUniforms.uScale.value = pixels / span;
    winterUniforms.uGale.value.set(Math.cos(heading), 0, Math.sin(heading)).multiplyScalar(0.24 * windForce(wind.strength));
    sky.update(gl, Math.min(delta, 0.1));
  }, BEFORE_MIRROR);

  return (
    <group ref={stage}>
      <mesh name={AMBIENCE_GROUP} material={materials.sky} renderOrder={BEHIND_ALL} frustumCulled={false} dispose={null}>
        <planeGeometry args={[2, 2]} />
      </mesh>
      <mesh geometry={shapes.hill} material={materials.hill} renderOrder={2} receiveShadow dispose={null} />
      <mesh geometry={shapes.gifts} material={materials.gifts} castShadow receiveShadow dispose={null} />
      {lite ? (
        <mesh name={AMBIENCE_GROUP} position={[0, FLOOR_LEVEL, 0]} rotation={[-Math.PI / 2, 0, 0]} material={plainLake} receiveShadow>
          <circleGeometry args={[LAKE_REACH, 72]} />
        </mesh>
      ) : (
        <FloorMirror level={FLOOR_LEVEL} share={MIRROR_SHARE} reach={LAKE_REACH} surface={createLakeMaterial} />
      )}
      <mesh name={AMBIENCE_GROUP} geometry={shapes.mist} material={materials.mist} frustumCulled={false} renderOrder={4} dispose={null} />
      <points name={AMBIENCE_GROUP} geometry={shapes.flakes} material={materials.snowfall} frustumCulled={false} renderOrder={8} dispose={null} />
    </group>
  );
}
