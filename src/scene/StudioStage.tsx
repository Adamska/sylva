'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Color, ShaderMaterial, Vector3, type DirectionalLight, type HemisphereLight } from 'three';
import backdropFragment from '@/shaders/backdrop.frag';
import backdropVertex from '@/shaders/backdrop.vert';
import { useBotanyStore } from '@/store/useBotanyStore';
import { isFestive } from '@/types/botany';
import { BACK_LIGHT } from './LightShafts';
import { stepLife } from './lifeClock';
import { FACING, liveMood, stepMood } from './liveMood';
import { stepWeather } from './liveWeather';
import { MOODS } from './moods';
import { AMBIENCE_GROUP } from './studioBridge';
import { Pedestal } from './Pedestal';
import { Rainfall } from './Rainfall';
import { curtain, isWinter } from './scenery';
import { WinterScene } from './winter/WinterScene';

const BEHIND_ALL = 4;
const key = new Vector3();

function createBackdrop(): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader: backdropVertex,
    fragmentShader: backdropFragment,
    uniforms: { uBase: { value: new Color() }, uHalo: { value: new Color() }, uGlow: { value: new Vector3(0, 0, -1) }, uAspect: { value: 1 }, uHaze: { value: 0.6 } },
    depthWrite: false,
  });
}

export function StudioStage() {
  const mood = MOODS[useBotanyStore((state) => state.species.mood)];
  const reach = useBotanyStore((state) => (state.grove ? 9.5 : 5.5));
  const winter = useBotanyStore(isWinter);
  const lite = useBotanyStore((state) => state.quality === 'lite');
  const backdrop = useMemo(createBackdrop, []);
  const sky = useRef<HemisphereLight>(null);
  const keyLight = useRef<DirectionalLight>(null);
  const backLight = useRef<DirectionalLight>(null);
  const turn = useRef(0);

  useEffect(() => () => backdrop.dispose(), [backdrop]);
  useEffect(() => {
    if (!winter) curtain.busy = false;
  }, [winter]);

  useFrame(({ size, camera, scene }, delta) => {
    const state = useBotanyStore.getState();
    const { species, stage, shading } = state;
    const wintry = isWinter(state);
    stepLife(Math.min(delta, 0.1));
    stepWeather(wintry ? 'clear' : stage.weather, Math.min(delta, 0.1));
    if (wintry === isFestive(species.form)) stepMood(MOODS[species.mood], stage.daylight, wintry ? 0 : Math.atan2(camera.position.x, camera.position.z) - FACING, Math.min(delta, 0.1));
    scene.environmentRotation.y = liveMood.turn;
    const { uniforms } = backdrop;
    uniforms.uBase.value.copy(liveMood.backdrop);
    uniforms.uHalo.value.copy(liveMood.halo);
    uniforms.uGlow.value.set(...liveMood.backPosition);
    uniforms.uAspect.value = size.width / size.height;
    uniforms.uHaze.value = shading.haze;
    if (!sky.current || !keyLight.current || !backLight.current) return;
    sky.current.color.copy(liveMood.skyColor);
    sky.current.groundColor.copy(liveMood.groundColor);
    sky.current.intensity = 1.6 * liveMood.exposure;
    keyLight.current.color.copy(liveMood.keyColor);
    keyLight.current.intensity = liveMood.keyIntensity * liveMood.exposure;
    keyLight.current.position.copy(key.set(...liveMood.keyPosition));
    backLight.current.color.copy(liveMood.backColor);
    backLight.current.intensity = liveMood.backIntensity * liveMood.exposure * 0.45;
    backLight.current.position.set(...liveMood.backPosition);
    turn.current = 1 - turn.current;
    [keyLight.current.shadow, backLight.current.shadow].forEach((shadow, slot) => {
      shadow.autoUpdate = !lite;
      shadow.needsUpdate ||= lite && (slot === turn.current || !shadow.map);
    });
  });

  return (
    <>
      {!winter && (
        <mesh name={AMBIENCE_GROUP} material={backdrop} renderOrder={BEHIND_ALL} frustumCulled={false} dispose={null}>
          <planeGeometry args={[2, 2]} />
        </mesh>
      )}
      <hemisphereLight ref={sky} />
      <directionalLight key={lite ? 'key-lite' : 'key'} ref={keyLight} castShadow shadow-mapSize={lite ? [1024, 1024] : [2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={2.5}>
        <orthographicCamera attach="shadow-camera" args={[-reach, reach, reach + 0.5, -reach * 0.6, 0.5, 30]} />
      </directionalLight>
      <directionalLight key={lite ? 'back-lite' : 'back'} ref={backLight} name={BACK_LIGHT} castShadow shadow-mapSize={lite ? [512, 512] : [1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={2.5}>
        <orthographicCamera attach="shadow-camera" args={[-reach, reach, reach + 1.5, -reach * 0.7, 0.5, 30]} />
      </directionalLight>
      {winter ? <WinterScene /> : <Pedestal mood={mood} />}
      {!winter && <Rainfall />}
    </>
  );
}
