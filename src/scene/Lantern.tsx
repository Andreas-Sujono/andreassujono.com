import { useFrame } from '@react-three/fiber';
import { useRef, useState } from 'react';
import type { Group } from 'three';
import { journey, type Stop } from '../journey/journey';
import { Clickable } from './Clickable';
import { Box, type Vec3 } from './parts';

const HANG = 0.36;
const PUSH_MS = 2500;

type LanternProps = { at: Vec3; color?: string; stop?: Stop };

export function Lantern({ at, color = '#e2492f', stop }: LanternProps) {
  const [lit, setLit] = useState(true);
  const swing = useRef<Group>(null);
  const pushedAt = useRef(Number.NEGATIVE_INFINITY);

  useFrame(({ clock }) => {
    if (!swing.current || journey.reduced) return;
    const push = Math.max(0, 1 - (performance.now() - pushedAt.current) / PUSH_MS);
    const breeze = Math.sin(clock.elapsedTime * 1.6 + at[0]) * 0.07;
    swing.current.rotation.z = breeze + Math.sin(clock.elapsedTime * 9) * push * 0.4;
  });

  const toggle = () => {
    pushedAt.current = performance.now();
    setLit((current) => !current);
  };

  return (
    <Clickable at={[at[0], at[1] + HANG, at[2]]} stop={stop} onSelect={toggle}>
      <group ref={swing}>
        <Box at={[0, -0.06, 0]} size={[0.2, 0.08, 0.2]} color="#22222c" />
        <Box at={[0, -HANG, 0]} size={[0.38, 0.52, 0.38]} color={lit ? color : '#6b3a34'} glow={lit} />
        <Box at={[0, -HANG - 0.3, 0]} size={[0.2, 0.08, 0.2]} color="#22222c" />
      </group>
    </Clickable>
  );
}
