'use client';

import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useDeferredValue, useEffect, useMemo, useRef } from 'react';
import type { Group, Mesh } from 'three';
import { requestBuild } from '@/engine/buildClient';
import { toGeometry } from '@/engine/geometry';
import { fitScale } from '@/engine/stage';
import { useBotanyStore } from '@/store/useBotanyStore';
import { isFestive } from '@/types/botany';
import { Grove } from './Grove';
import { createDepthOrder, type DepthOrder } from './depthOrder';
import { currentLife } from './lifeClock';
import { cutMood, liveMood } from './liveMood';
import { curtain, isWinter } from './scenery';
import { liveWeather } from './liveWeather';
import { Ornaments } from './Ornaments';
import { FULL_WIND, windForce } from './gust';
import { createWindField } from './windField';
import { applyForm, applyMood, applyPalette, applySeason, createSpecimenMaterials, easeScan } from './specimenMaterials';
import { studio, type DisplayedSpecimen } from './studioBridge';

const GROW_SECONDS = 2.2;
const RETRACT_SECONDS = 0.55;
const CENTRE = { x: 0, z: 0, turn: 0 };
const DEG_TO_RAD = Math.PI / 180;

function release(specimen: DisplayedSpecimen | null): void {
  specimen?.bark.dispose();
  specimen?.foliage.dispose();
}

function changeScenery(next: DisplayedSpecimen, first: boolean): boolean {
  const state = useBotanyStore.getState();
  const winter = isFestive(next.form);
  if (first || winter === isWinter(state)) {
    if (state.winter === null) state.setWinter(winter);
    return true;
  }
  if (!curtain.close()) return false;
  curtain.busy = true;
  cutMood();
  state.setWinter(winter);
  return true;
}

export function BotanicalSpecimen() {
  const grammar = useDeferredValue(useBotanyStore((state) => state.species.grammar));
  const form = useDeferredValue(useBotanyStore((state) => state.species.form));
  const seed = useBotanyStore((state) => state.species.seed);
  const palette = useBotanyStore((state) => state.species.palette);
  const growthCycle = useBotanyStore((state) => state.growthCycle);
  const cuts = useBotanyStore((state) => state.cuts);

  const materials = useMemo(createSpecimenMaterials, []);
  const field = useMemo(() => createWindField(materials.uniforms), [materials]);
  const group = useRef<Group>(null);
  const barkMesh = useRef<Mesh>(null);
  const foliageMesh = useRef<Mesh>(null);
  const shown = useRef<DisplayedSpecimen | null>(null);
  const staged = useRef<DisplayedSpecimen | null>(null);
  const order = useRef<DepthOrder | null>(null);
  const motion = useRef({ growth: 0, retracting: false, awaiting: false, windClock: 0 });

  useEffect(
    () => () => {
      materials.dispose();
      field.dispose();
      release(shown.current);
      release(staged.current);
      shown.current = staged.current = studio.specimen = null;
    },
    [materials, field],
  );

  useEffect(() => {
    let stale = false;
    motion.current.awaiting = true;
    void requestBuild({ grammar, form, seed, cuts }).then((data) => {
      if (stale) return;
      release(staged.current);
      staged.current = { bark: toGeometry(data.bark), foliage: toGeometry(data.foliage), limbs: data.limbs, stats: data.stats, trunkRadius: form.trunkRadius, form };
      motion.current.awaiting = false;
      useBotanyStore.getState().reportStats(data.stats);
    });
    return () => {
      stale = true;
    };
  }, [grammar, form, seed, cuts]);

  useEffect(() => {
    if (shown.current) motion.current.retracting = true;
    useBotanyStore.getState().regrow();
  }, [growthCycle]);

  useEffect(() => {
    if (!motion.current.retracting) applyPalette(materials.uniforms, palette, !isFestive(useBotanyStore.getState().species.form));
  }, [materials, palette]);

  const prune = (event: ThreeEvent<MouseEvent>) => {
    if (!event.altKey || !group.current) return;
    event.stopPropagation();
    const spot = group.current.worldToLocal(event.point.clone());
    const store = useBotanyStore.getState();
    store.prune(spot.x, spot.y, spot.z);
    store.announce('Branch pruned · press B to regrow');
  };

  useFrame((state, delta) => {
    const { wind, shading, highlightRule, species } = useBotanyStore.getState();
    const life = currentLife();
    const { uniforms } = materials;
    const current = motion.current;
    const step = Math.min(delta, 0.1);
    const heading = wind.headingDeg * DEG_TO_RAD;

    if (current.retracting) {
      current.growth = Math.max(0, current.growth - step / RETRACT_SECONDS);
      if (current.growth === 0 && !current.awaiting) current.retracting = false;
    } else if (!curtain.covers) {
      current.growth = Math.min(1, current.growth + step / GROW_SECONDS);
    }

    const next = staged.current;
    if (next && !current.retracting && barkMesh.current && foliageMesh.current && group.current && changeScenery(next, !shown.current)) {
      staged.current = null;
      release(shown.current);
      shown.current = studio.specimen = next;
      barkMesh.current.geometry = next.bark;
      foliageMesh.current.geometry = next.foliage;
      order.current = createDepthOrder(next.foliage);
      group.current.scale.setScalar(fitScale(next.stats));
      uniforms.uSpecimenHeight.value = next.stats.height;
      uniforms.uTrunkRadius.value = next.trunkRadius;
      applyPalette(uniforms, species.palette, !isFestive(species.form));
      applyForm(uniforms, next.form, next.stats.height);
      field.plant(0, next.limbs ?? null, next.form, next.stats.height, CENTRE);
    }

    if (group.current) order.current?.track(state.camera, group.current, state.clock.elapsedTime);
    applyMood(uniforms, liveMood, isWinter(useBotanyStore.getState()) ? 0 : 1);
    current.windClock += step * wind.speed;
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uWindTime.value = current.windClock;
    uniforms.uWindStrength.value += (windForce(wind.strength) - uniforms.uWindStrength.value) * Math.min(1, step * 4);
    uniforms.uTurbulence.value = wind.turbulence;
    field.blow(step * wind.speed, { clock: current.windClock, mean: uniforms.uWindStrength.value * FULL_WIND, turbulence: wind.turbulence }, heading);
    uniforms.uWindDirection.value.set(Math.cos(heading), Math.sin(heading));
    uniforms.uFlutter.value = shading.flutter;
    uniforms.uTranslucency.value = shading.translucency;
    uniforms.uBarkRelief.value = shading.barkRelief;
    uniforms.uGrowth.value = (1 - (1 - current.growth) ** 3) * life.age;
    applySeason(uniforms, shown.current?.form ?? species.form, life.season);
    uniforms.uDamp.value = liveWeather.damp;
    uniforms.uDew.value = liveWeather.dew;
    uniforms.uRime.value = liveWeather.frost;
    easeScan(uniforms, step);
    uniforms.uHighlightRule.value = highlightRule ?? uniforms.uHighlightRule.value;
    uniforms.uHighlight.value += ((highlightRule === null ? 0 : 1) - uniforms.uHighlight.value) * Math.min(1, step * 10);
  });

  return (
    <>
      <Grove materials={materials} field={field} />
      <group ref={group}>
        <mesh ref={barkMesh} onClick={prune} material={materials.bark} customDepthMaterial={materials.barkDepth} castShadow receiveShadow frustumCulled={false} dispose={null} />
        <mesh ref={foliageMesh} renderOrder={1} material={materials.foliage} customDepthMaterial={materials.foliageDepth} castShadow receiveShadow frustumCulled={false} dispose={null} />
        <Ornaments uniforms={materials.uniforms} />
      </group>
    </>
  );
}
