import { useFrame } from '@react-three/fiber';
import { type ReactNode, useMemo, useRef } from 'react';
import type { Group } from 'three';
import { doorOpenAt, journey, STORE_FRONT_Z, type Stop } from '../journey/journey';
import { Lantern } from './Lantern';
import { Steam } from './Life';
import { Box, Picture, Sign } from './parts';
import { shojiTexture } from './textures';

const WIDTH = 7;
const DEPTH = 6;
const HEIGHT = 3.6;
const DOOR_SLIDE = 3.4;
const NOREN_X = [-1.35, -0.45, 0.45, 1.35];

export type StoreTheme = {
  sign: string;
  accent: string;
  wall: string;
  floor: string;
  wood: string;
  light: string;
  chimney?: boolean;
};

type StoreProps = { stop: Stop; theme: StoreTheme; children: ReactNode };

export function Store({ stop, theme, children }: StoreProps) {
  const door = useMemo(shojiTexture, []);
  const leftDoor = useRef<Group>(null);
  const rightDoor = useRef<Group>(null);
  const noren = useRef<Group>(null);

  useFrame(({ clock }) => {
    const open = doorOpenAt(journey.u, stop);
    if (leftDoor.current) leftDoor.current.position.x = -WIDTH / 4 - open * DOOR_SLIDE;
    if (rightDoor.current) rightDoor.current.position.x = WIDTH / 4 + open * DOOR_SLIDE;
    noren.current?.children.forEach((cloth, i) => {
      const breeze = journey.reduced ? 0 : Math.sin(clock.elapsedTime * 1.8 + i * 0.7) * 0.09;
      cloth.rotation.x = open * (1.25 + (i % 2) * 0.15) + breeze * (1 - open);
    });
  });

  return (
    <group position={[stop.x, 0, STORE_FRONT_Z]}>
      <Shell theme={theme} />
      {theme.chimney && (
        <>
          <Box at={[2.2, 5.6, -2.4]} size={[0.5, 1, 0.5]} color="#7a4630" />
          <Steam at={[2.2, 6.2, -2.4]} size={2.6} />
        </>
      )}
      <pointLight position={[0, 3, -2.8]} color={theme.light} intensity={26} distance={9} />
      {children}

      <group ref={leftDoor}>
        <Picture texture={door} at={[0, 1.55, 0.08]} size={[WIDTH / 2, 3.1]} />
      </group>
      <group ref={rightDoor}>
        <Picture texture={door} at={[0, 1.55, 0.08]} size={[WIDTH / 2, 3.1]} />
      </group>

      <group ref={noren} position={[0, 3.1, 0.2]}>
        {NOREN_X.map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <Box at={[0, -0.42, 0]} size={[0.84, 0.84, 0.03]} color={theme.accent} />
            <Box at={[0, -0.42, 0.02]} size={[0.3, 0.3, 0.02]} color="#f4e9d0" />
          </group>
        ))}
      </group>

      <Sign
        lines={[theme.sign]}
        width={160}
        height={28}
        size={20}
        background={theme.accent}
        color="#fff8ea"
        border="#f4e9d0"
        at={[0, 3.75, 0.36]}
        scale={[5.2, 0.9]}
        glow
      />
      <Lantern at={[-3.1, 2.75, 0.45]} />
      <Lantern at={[3.1, 2.75, 0.45]} />
    </group>
  );
}

function Shell({ theme }: { theme: StoreTheme }) {
  const midZ = -DEPTH / 2;
  return (
    <>
      <Box at={[0, 0.01, midZ]} size={[WIDTH, 0.06, DEPTH]} color={theme.floor} />
      <Box at={[0, HEIGHT / 2, -DEPTH]} size={[WIDTH, HEIGHT, 0.1]} color={theme.wall} />
      <Box at={[-WIDTH / 2, HEIGHT / 2, midZ]} size={[0.12, HEIGHT, DEPTH]} color={theme.wall} />
      <Box at={[WIDTH / 2, HEIGHT / 2, midZ]} size={[0.12, HEIGHT, DEPTH]} color={theme.wall} />
      <Box at={[0, HEIGHT, midZ]} size={[WIDTH, 0.12, DEPTH]} color={theme.wood} />
      <Box at={[0, 3.75, 0]} size={[WIDTH + 0.3, 1.2, 0.3]} color={theme.wood} />
      <Box at={[-WIDTH / 2, 1.6, 0]} size={[0.25, 3.2, 0.3]} color={theme.wood} />
      <Box at={[WIDTH / 2, 1.6, 0]} size={[0.25, 3.2, 0.3]} color={theme.wood} />
      <Box at={[0, 4.6, midZ + 0.5]} size={[WIDTH + 1, 0.3, DEPTH + 1.6]} color="#35405f" />
      <Box at={[0, 4.95, midZ]} size={[WIDTH - 0.4, 0.4, DEPTH - 0.6]} color="#414e70" />
      <Box at={[0, 5.3, midZ]} size={[WIDTH - 2, 0.35, DEPTH - 2.4]} color="#4d5b80" />
    </>
  );
}
