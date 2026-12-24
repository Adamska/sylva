'use client';

import { useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { SteadyPass } from './steadyPass';

export function Steadiness() {
  const camera = useThree((state) => state.camera);
  const pass = useMemo(() => new SteadyPass(camera), [camera]);
  useEffect(() => () => pass.dispose(), [pass]);

  return <primitive object={pass} dispose={null} />;
}
