'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { MathUtils, type Group, type PointLight } from 'three';
import { fitScale } from '@/engine/stage';
import { useBotanyStore } from '@/store/useBotanyStore';
import { isFestive } from '@/types/botany';
import { createCloseNeedles } from './closeNeedles';
import { createCloseStamens } from './closeStamens';
import { buildOrnaments, createOrnamentMaterials, LAMP, lightOrnaments, type Ornaments as Dressing } from './ornamentKit';
import type { SpecimenUniforms } from './specimenMaterials';
import { warmUp } from './warmUp';
import { studio, type DisplayedSpecimen } from './studioBridge';
import { hearth } from './winter/winterUniforms';

const DRESS_SECONDS = 2.6;
const STRIP_SECONDS = 0.3;
const GROWN = 0.985;
const POOL_INTENSITY = 9;

export function Ornaments({ uniforms }: { uniforms: SpecimenUniforms }) {
  const materials = useMemo(() => createOrnamentMaterials(uniforms), [uniforms]);
  const needles = useMemo(() => createCloseNeedles(uniforms), [uniforms]);
  const stamens = useMemo(() => createCloseStamens(uniforms), [uniforms]);
  const lite = useBotanyStore((state) => state.quality === 'lite');
  const holder = useRef<Group>(null);
  const pool = useRef<PointLight>(null);
  const worn = useRef({ specimen: null as DisplayedSpecimen | null, dressing: null as Dressing | null });

  useEffect(() => {
    const current = worn.current;
    return () => {
      current.dressing?.dispose();
      current.specimen = current.dressing = null;
      materials.dispose();
      hearth.lit = 0;
      lightOrnaments(uniforms, null, 1, 0, 0);
      needles.dispose();
      stamens.dispose();
    };
  }, [materials, needles, stamens, uniforms]);

  useFrame(({ gl, scene, camera }, delta) => {
    const current = worn.current;
    const specimen = studio.specimen;
    if (specimen !== current.specimen && holder.current) {
      if (current.dressing) {
        holder.current.remove(current.dressing.group);
        current.dressing.dispose();
      }
      current.specimen = specimen;
      current.dressing = specimen && isFestive(specimen.form) ? buildOrnaments(specimen, materials) : null;
      if (current.dressing && specimen) {
        const { group } = current.dressing;
        holder.current.add(group);
        group.visible = false;
        void Promise.all([warmUp(gl, group, camera, scene), warmUp(gl, needles.mesh, camera, scene)]).then(() => (group.visible = true));
        pool.current?.position.set(0, specimen.stats.height * 0.3, 0);
      }
      materials.dress.value = 0;
    }
    const step = Math.min(delta, 0.1);
    const ready = current.dressing?.group.visible === true && uniforms.uGrowth.value > GROWN;
    materials.dress.value = MathUtils.clamp(materials.dress.value + (ready ? step / DRESS_SECONDS : -step / STRIP_SECONDS), 0, 1);
    const lit = MathUtils.smoothstep(materials.dress.value, 0.5, 1);
    hearth.lit = current.dressing ? lit : 0;
    const scale = current.specimen ? fitScale(current.specimen.stats) : 1;
    lightOrnaments(uniforms, current.dressing, scale, lit, MathUtils.smoothstep(materials.dress.value, 0, 0.75));
    needles.track(current.specimen, camera, scale, !lite && current.dressing?.group.visible === true);
    stamens.track(current.specimen, camera, scale, !lite && current.dressing === null);
    if (pool.current) pool.current.intensity = POOL_INTENSITY * lit;
  });

  return (
    <group ref={holder}>
      <primitive object={needles.mesh} visible={false} dispose={null} />
      <primitive object={stamens.mesh} dispose={null} />
      <pointLight ref={pool} color={LAMP} intensity={0} distance={9} decay={1.6} />
    </group>
  );
}
