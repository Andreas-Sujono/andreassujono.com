import { useFrame } from '@react-three/fiber';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { type Group, MeshLambertMaterial } from 'three';
import { CONTACT } from '../content';
import { dayAt, journey, ramp, SHRINE } from '../journey/journey';
import { Clickable } from './Clickable';
import { Lantern } from './Lantern';
import { Cat } from './Life';
import { Box, Sign, type Vec3 } from './parts';
import { facadeTextures, roadTexture } from './textures';
import { Railway } from './Train';

const WALLS = ['#d8b48a', '#b9856b', '#8fa39a', '#cbb9a0'];
const BUILDINGS: { x: number; w: number; h: number }[] = [
  { x: 6.8, w: 4, h: 6.5 },
  { x: 10.4, w: 3, h: 4.6 },
  { x: 21.8, w: 3.6, h: 5.4 },
  { x: 25.9, w: 4, h: 7.4 },
  { x: 37.6, w: 3.2, h: 7 },
  { x: 41.7, w: 4.2, h: 5.2 },
  { x: 54, w: 3.4, h: 6.2 },
];
const POLES = [8, 24, 40, 56];

export function Street() {
  return (
    <>
      <Ground />
      <Opening />
      <Railway />
      <Buildings />
      {POLES.map((x, i) => (
        <Pole key={x} x={x} wired={i > 0} />
      ))}
      <VendingMachine at={[25, 0, -2.3]} color="#c23a28" />
      <VendingMachine at={[26.1, 0, -2.3]} color="#2f5d62" />
      <VendingMachine at={[41.2, 0, -2.3]} color="#e8dfc8" />
      <Shrine />
    </>
  );
}

function Ground() {
  const road = useMemo(roadTexture, []);
  return (
    <>
      <mesh position={[32, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[180, 40]} />
        <meshLambertMaterial map={road} />
      </mesh>
      <Box at={[32, 0.01, -1.9]} size={[180, 0.04, 2.2]} color="#b9ab98" />
      <Box at={[32, 0.02, -0.75]} size={[180, 0.05, 0.12]} color="#8c8078" />
      <Box at={[32, 0.005, 2.2]} size={[180, 0.02, 0.14]} color="#e8dfc8" />
    </>
  );
}

const HOUSES = [
  { x: -11.4, w: 3.6, h: 2.5, wall: '#e6d3ac' },
  { x: -7.4, w: 3.2, h: 3, wall: '#cfa583' },
  { x: -3.8, w: 3, h: 2.4, wall: '#efe0bd' },
];

function Opening() {
  return (
    <>
      {HOUSES.map((house) => (
        <House key={house.x} {...house} />
      ))}
      <Tree at={[-0.9, 0, -5.6]} />
      <Tree at={[3.2, 0, -6.2]} />
      <Box at={[-4.4, 0.35, -3.3]} size={[18, 0.7, 0.25]} color="#a89a8a" />
      <Box at={[-4.4, 0.85, -3.4]} size={[18, 0.45, 0.4]} color="#5f8f6c" />

      <group position={[-1.75, 0, -1.9]}>
        <Box at={[0, 0.48, 0]} size={[1.7, 0.1, 0.5]} color="#8a5636" />
        <Box at={[0, 0.85, -0.22]} size={[1.7, 0.3, 0.08]} color="#8a5636" />
        <Box at={[-0.7, 0.22, 0]} size={[0.1, 0.44, 0.4]} color="#4a3226" />
        <Box at={[0.7, 0.22, 0]} size={[0.1, 0.44, 0.4]} color="#4a3226" />
      </group>
      <Cat at={[-2, 0.53, -1.85]} />

      <Clickable at={[1.65, 0, -2]}>
        <Box at={[0, 0.9, 0]} size={[0.1, 1.8, 0.1]} color="#5b6072" />
        <Box at={[0, 0.05, 0]} size={[0.6, 0.1, 0.5]} color="#8c8078" />
        <Sign
          lines={['あんどれあす', 'ANDREAS']}
          width={128}
          height={56}
          size={18}
          background="#fff8ea"
          color="#241f2e"
          border="#c23a28"
          at={[0, 1.8, 0.07]}
          scale={[1.7, 0.74]}
        />
      </Clickable>
    </>
  );
}

function House({ x, w, h, wall }: { x: number; w: number; h: number; wall: string }) {
  return (
    <group position={[x, 0, -6]}>
      <Box at={[0, h / 2, 0]} size={[w, h, 2.6]} color={wall} />
      <Box at={[0, h + 0.1, 0]} size={[w + 0.7, 0.24, 3.4]} color="#4d5b80" />
      <Box at={[0, h + 0.36, 0]} size={[w - 0.2, 0.3, 2.4]} color="#5b6a92" />
      <Box at={[0, h + 0.64, 0]} size={[w - 1.2, 0.28, 1.3]} color="#6a7aa3" />
      <Box at={[-w / 4, h - 0.75, 1.31]} size={[0.9, 0.75, 0.04]} color="#ffdf9e" glow />
      <Box at={[-w / 4, h - 0.75, 1.34]} size={[0.06, 0.75, 0.04]} color="#5a3324" />
      <Box at={[w / 4, h - 0.75, 1.31]} size={[0.9, 0.75, 0.04]} color="#6f8ea0" />
      <Box at={[w / 4, h - 0.75, 1.34]} size={[0.06, 0.75, 0.04]} color="#5a3324" />
    </group>
  );
}

function Sway({ at, children }: { at: Vec3; children: ReactNode }) {
  const group = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!group.current || journey.reduced) return;
    group.current.rotation.z = Math.sin(clock.elapsedTime * 1.1 + at[0]) * 0.025;
  });
  return (
    <group ref={group} position={at}>
      {children}
    </group>
  );
}

function Tree({ at }: { at: Vec3 }) {
  return (
    <Sway at={at}>
      <Box at={[0, 0.8, 0]} size={[0.3, 1.6, 0.3]} color="#6b4736" />
      <Box at={[0, 2.1, 0]} size={[2.1, 1.2, 1.8]} color="#e9a59b" />
      <Box at={[-0.25, 2.8, 0]} size={[1.4, 0.7, 1.3]} color="#f3bdb0" />
      <Box at={[0.85, 1.85, 0.3]} size={[0.8, 0.6, 0.9]} color="#f3bdb0" />
    </Sway>
  );
}

function Buildings() {
  const materials = useMemo(
    () =>
      BUILDINGS.map(
        (_, i) =>
          new MeshLambertMaterial({
            ...facadeTextures(i * 31 + 7, WALLS[i % WALLS.length]),
            emissive: '#ffffff',
            emissiveIntensity: 0,
          }),
      ),
    [],
  );

  useEffect(
    () => () => {
      for (const material of materials) material.dispose();
    },
    [materials],
  );

  useFrame(() => {
    const night = ramp(dayAt(journey.u), 0.45, 0.85);
    for (const material of materials) material.emissiveIntensity = night;
  });

  return BUILDINGS.map(({ x, w, h }, i) => (
    <group key={x} position={[x, 0, -6]}>
      <mesh material={materials[i]} position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, 5]} />
      </mesh>
      <Box at={[0, h + 0.1, 0]} size={[w + 0.3, 0.25, 5.3]} color="#4d5b80" />
    </group>
  ));
}

// Wires run back to the previous pole. The first has none, which keeps the sky behind the title clear.
function Pole({ x, wired }: { x: number; wired: boolean }) {
  return (
    <group position={[x, 0, -1.9]}>
      <Box at={[0, 3.3, 0]} size={[0.18, 6.6, 0.18]} color="#6d6a70" />
      <Box at={[0, 6, 0]} size={[0.12, 0.12, 1.4]} color="#4a4a55" />
      <Box at={[0.22, 5, 0]} size={[0.34, 0.6, 0.34]} color="#7f7f8a" />
      {wired && (
        <>
          <Box at={[-8, 6.1, 0.6]} size={[16, 0.03, 0.03]} color="#2a2a34" />
          <Box at={[-8, 6.1, -0.6]} size={[16, 0.03, 0.03]} color="#2a2a34" />
        </>
      )}
    </group>
  );
}

const CANS = [-0.25, 0, 0.25];
const DROP_MS = 500;

function VendingMachine({ at, color }: { at: Vec3; color: string }) {
  const [sold, setSold] = useState(0);
  const can = useRef<Group>(null);
  const soldAt = useRef(0);

  useFrame(() => {
    if (!can.current) return;
    const fall = Math.min(1, (performance.now() - soldAt.current) / DROP_MS);
    can.current.position.y = 0.42 + (1 - fall * fall) * 0.7;
  });

  const buy = () => {
    soldAt.current = performance.now();
    setSold((count) => count + 1);
  };

  return (
    <Clickable at={at} onSelect={buy}>
      <Box at={[0, 0.95, 0]} size={[0.95, 1.9, 0.7]} color={color} />
      <Box at={[0, 1.3, 0.36]} size={[0.8, 0.85, 0.02]} color="#fff3cf" glow />
      {[1.1, 1.5].map((y) =>
        CANS.map((x) => (
          <Box key={`${x}-${y}`} at={[x, y, 0.38]} size={[0.14, 0.24, 0.02]} color="#2f7d6b" />
        )),
      )}
      <Box at={[0, 0.4, 0.36]} size={[0.7, 0.24, 0.02]} color="#2a2a34" />
      <group ref={can} visible={sold > 0}>
        <Box at={[0, 0, 0.42]} size={[0.24, 0.14, 0.08]} color={CAN_COLORS[sold % CAN_COLORS.length]} />
      </group>
    </Clickable>
  );
}

const CAN_COLORS = ['#c23a28', '#d79a2b', '#2f7d6b'];

const TREES: Vec3[] = [
  [-7, 0, -9],
  [-4.6, 0, -12],
  [4.8, 0, -12],
  [6.6, 0, -8.6],
  [9.4, 0, -10.5],
];
const STEPS = [0, 1, 2, 3];
const VERMILION = '#d8432f';

function Shrine() {
  return (
    <group position={[64, 0, 0]}>
      <Box at={[-1.7, 2.1, -4]} size={[0.38, 4.2, 0.38]} color={VERMILION} />
      <Box at={[1.7, 2.1, -4]} size={[0.38, 4.2, 0.38]} color={VERMILION} />
      <Box at={[0, 3.5, -4]} size={[4.2, 0.26, 0.28]} color={VERMILION} />
      <Box at={[0, 4.35, -4]} size={[5, 0.34, 0.42]} color={VERMILION} />
      <Box at={[0, 4.6, -4]} size={[5.4, 0.2, 0.55]} color="#241f2e" />
      <Box at={[0, 3.93, -4]} size={[0.5, 0.6, 0.2]} color="#241f2e" />
      {CONTACT.links.map((link, i) => (
        <WishPlaque key={link.url} at={[(i - 1) * 1.05, 3.37, -3.9]} {...link} />
      ))}
      {STEPS.map((i) => (
        <Box
          key={i}
          at={[0, 0.12 + i * 0.12, -6 - i * 0.6]}
          size={[3.2, 0.24 + i * 0.24, 0.6]}
          color="#a39a94"
        />
      ))}
      <group position={[0, 0.9, -10]}>
        <Box at={[0, 0.8, 0]} size={[3, 1.6, 2]} color="#8a5636" />
        <Box at={[0, 0.75, 1.02]} size={[1.2, 1.3, 0.04]} color="#ffd36e" glow />
        <Box at={[0, 1.8, 0.1]} size={[4.4, 0.35, 3]} color="#35405f" />
        <Box at={[0, 2.15, 0]} size={[3, 0.4, 2]} color="#414e70" />
      </group>
      <Box at={[0, 0.45, -10.2]} size={[6, 0.9, 4]} color="#7f7770" />
      {[-2.7, 2.7].map((x) => (
        <group key={x} position={[x, 0, -3.4]}>
          <Box at={[0, 0.5, 0]} size={[0.3, 1, 0.3]} color="#a39a94" />
          <Lantern at={[0, 1.35, 0]} color="#ffd36e" stop={SHRINE} />
        </group>
      ))}
      {TREES.map((at) => (
        <Cedar key={at.join()} at={at} />
      ))}
      <pointLight position={[0, 3, -1.5]} color="#ffc98a" intensity={22} distance={10} />
    </group>
  );
}

function WishPlaque({ at, label, url }: { at: Vec3; label: string; url: string }) {
  const open = () => window.open(url, '_blank', 'noopener,noreferrer');
  return (
    <Clickable at={at} stop={SHRINE} onSelect={open}>
      <Sway at={[0, 0, 0]}>
        <Box at={[0, -0.12, 0]} size={[0.04, 0.24, 0.04]} color="#c23a28" />
        <Sign
          lines={[label]}
          width={80}
          height={46}
          size={15}
          background="#e8c890"
          color="#241f2e"
          border="#8a5a34"
          at={[0, -0.52, 0]}
          scale={[0.98, 0.56]}
          glow
        />
      </Sway>
    </Clickable>
  );
}

function Cedar({ at }: { at: Vec3 }) {
  return (
    <Sway at={at}>
      <Box at={[0, 0.8, 0]} size={[0.5, 1.6, 0.5]} color="#5a3d2e" />
      <Box at={[0, 2.4, 0]} size={[2.6, 1.7, 2.6]} color="#2c5a4c" />
      <Box at={[0, 4, 0]} size={[1.9, 1.6, 1.9]} color="#34685a" />
      <Box at={[0, 5.4, 0]} size={[1.1, 1.4, 1.1]} color="#3d7768" />
    </Sway>
  );
}
