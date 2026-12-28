import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import {
  Color,
  type Group,
  type InstancedMesh,
  type Mesh,
  type MeshBasicMaterial,
  type MeshLambertMaterial,
  Object3D,
} from 'three';
import { dayAt, journey, ramp } from '../journey/journey';
import { Clickable } from './Clickable';
import { Box, planeGeometry, type Vec3 } from './parts';
import { PERSON, PersonShadow } from './Player';
import { createCatFrames, createCloudTexture, createPersonFrames } from './sprites';

// Ambient motion that runs without scrolling. Everything here holds still with reduced motion.
export function Life() {
  return (
    <>
      <Clouds />
      <Birds />
      <Drift />
      {PASSERSBY.map((passerby) => (
        <Passerby key={passerby.from} {...passerby} />
      ))}
    </>
  );
}

const wrap = (value: number, size: number) => ((value % size) + size) % size;

const CLOUDS = [
  { x: 6, y: 15, size: 13, speed: 0.5 },
  { x: 34, y: 12.5, size: 9, speed: 0.8 },
  { x: 58, y: 17, size: 16, speed: 0.4 },
  { x: 82, y: 13.5, size: 11, speed: 0.65 },
];
const CLOUD_SPAN = 100;
const CLOUD_DAY = new Color('#fff6e6');
const CLOUD_NIGHT = new Color('#3a4675');

function Clouds() {
  const texture = useMemo(createCloudTexture, []);
  const group = useRef<Group>(null);

  useFrame(({ camera, clock }) => {
    const time = journey.reduced ? 0 : clock.elapsedTime;
    const night = ramp(dayAt(journey.u), 0.6, 1);
    group.current?.children.forEach((child, i) => {
      const { x, speed } = CLOUDS[i];
      const drift = wrap(x + time * speed - camera.position.x * 0.15, CLOUD_SPAN);
      child.position.x = camera.position.x + drift - CLOUD_SPAN / 2;
      const material = (child as Mesh).material as MeshBasicMaterial;
      material.color.lerpColors(CLOUD_DAY, CLOUD_NIGHT, night);
    });
  });

  return (
    <group ref={group}>
      {CLOUDS.map(({ x, y, size }) => (
        <mesh key={x} geometry={planeGeometry} position={[x, y, -44]} scale={[size, size / 4, 1]}>
          <meshBasicMaterial map={texture} alphaTest={0.5} fog={false} />
        </mesh>
      ))}
    </group>
  );
}

const BIRDS: Vec3[] = [
  [0, 7.4, -18],
  [1.3, 7.9, -18.5],
  [2.4, 7.2, -17.5],
];
const BIRD_SPAN = 60;

function Birds() {
  const flock = useRef<Group>(null);
  useFrame(({ camera, clock }) => {
    if (!flock.current) return;
    const time = clock.elapsedTime;
    flock.current.visible = !journey.reduced && dayAt(journey.u) < 0.75;
    flock.current.position.x =
      camera.position.x + wrap(time * 2.2 - camera.position.x + 20, BIRD_SPAN) - BIRD_SPAN / 2;
    flock.current.children.forEach((bird, i) => {
      const flap = Math.sin(time * 9 + i * 1.7) * 0.6;
      bird.position.y = BIRDS[i][1] + Math.sin(time * 1.3 + i) * 0.2;
      bird.children[0].rotation.z = flap;
      bird.children[1].rotation.z = -flap;
    });
  });
  return (
    <group ref={flock}>
      {BIRDS.map((at) => (
        <group key={at[0]} position={at}>
          <group>
            <Box at={[0.2, 0, 0]} size={[0.4, 0.07, 0.16]} color="#34344a" />
          </group>
          <group>
            <Box at={[-0.2, 0, 0]} size={[0.4, 0.07, 0.16]} color="#34344a" />
          </group>
        </group>
      ))}
    </group>
  );
}

const DRIFT_COUNT = 46;
const DRIFT_SPAN = { x: 26, y: 6 };
const PETAL = new Color('#f7b7ae');
const FIREFLY = new Color('#ffe27a');

// Petals by day, fireflies by night.
function Drift() {
  const mesh = useRef<InstancedMesh>(null);
  const material = useRef<MeshBasicMaterial>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: DRIFT_COUNT }, () => ({
        x: Math.random() * DRIFT_SPAN.x,
        y: Math.random() * DRIFT_SPAN.y,
        z: Math.random() * 5 - 2.2,
        phase: Math.random() * 6,
        speed: 0.4 + Math.random() * 0.6,
      })),
    [],
  );

  useFrame(({ camera, clock }) => {
    if (!mesh.current || !material.current) return;
    mesh.current.visible = !journey.reduced;
    if (journey.reduced) return;
    const time = clock.elapsedTime;
    const night = ramp(dayAt(journey.u), 0.6, 0.9);
    material.current.color.lerpColors(PETAL, FIREFLY, night);
    seeds.forEach(({ x, y, z, phase, speed }, i) => {
      const sway = Math.sin(time * 1.4 + phase);
      const wind = time * speed * (1 - night * 0.7);
      const twinkle = 1 - night * (0.5 + 0.5 * Math.sin(time * 2.5 + phase * 3));
      dummy.position.set(
        camera.position.x + wrap(x + wind - camera.position.x, DRIFT_SPAN.x) - DRIFT_SPAN.x / 2,
        0.2 + wrap(y - wind * 0.45 + sway * 0.15, DRIFT_SPAN.y),
        z + sway * 0.2,
      );
      dummy.rotation.set(time + phase, time * 0.7 + phase, 0);
      dummy.scale.setScalar(0.09 * twinkle);
      dummy.updateMatrix();
      mesh.current?.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, DRIFT_COUNT]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 0.3]} />
      <meshBasicMaterial ref={material} />
    </instancedMesh>
  );
}

type PasserbyProps = { from: number; to: number; speed: number; colors: Record<string, string> };

// Each one stays between two stores, so nobody walks through an indoor camera shot.
const PASSERSBY: PasserbyProps[] = [
  { from: 5, to: 11, speed: 0.8, colors: { j: '#2f7d6b', d: '#22594d', h: '#5a3d2e' } },
  { from: 20.5, to: 27.5, speed: 0.95, colors: { j: '#d79a2b', d: '#a06f1c', p: '#4a3226' } },
  { from: 37, to: 43, speed: 0.7, colors: { j: '#5a6aa8', d: '#414e80', h: '#8c8f9c' } },
  { from: 52.5, to: 59, speed: 0.85, colors: { j: '#8a5636', d: '#5f3a24', b: '#c23a28' } },
];

function Passerby({ from, to, speed, colors }: PasserbyProps) {
  const frames = useMemo(() => createPersonFrames(colors), [colors]);
  const group = useRef<Group>(null);
  const body = useRef<Mesh>(null);
  const material = useRef<MeshLambertMaterial>(null);

  useFrame(({ clock }) => {
    if (!group.current || !body.current || !material.current || journey.reduced) return;
    const length = to - from;
    const travelled = wrap(clock.elapsedTime * speed, length * 2);
    const returning = travelled > length;
    group.current.position.x = from + (returning ? length * 2 - travelled : travelled);
    body.current.scale.x = returning ? -PERSON.width : PERSON.width;
    material.current.map = frames.side[Math.floor(clock.elapsedTime * speed * 2.4) % 4];
  });

  return (
    <group ref={group} position={[from, 0, -1.1]}>
      <Clickable>
        <mesh
          ref={body}
          geometry={planeGeometry}
          position={[0, PERSON.height / 2 + 0.03, 0]}
          scale={[PERSON.width, PERSON.height, 1]}
        >
          <meshLambertMaterial ref={material} map={frames.side[0]} alphaTest={0.5} />
        </mesh>
      </Clickable>
      <PersonShadow />
    </group>
  );
}

export function Cat({ at }: { at: Vec3 }) {
  const frames = useMemo(createCatFrames, []);
  const material = useRef<MeshLambertMaterial>(null);
  useFrame(({ clock }) => {
    if (!material.current || journey.reduced) return;
    material.current.map = frames[clock.elapsedTime % 1.6 < 1.1 ? 0 : 1];
  });
  return (
    <Clickable at={at}>
      <mesh geometry={planeGeometry} position={[0, 0.3, 0]} scale={[0.72, 0.6, 1]}>
        <meshLambertMaterial ref={material} map={frames[0]} alphaTest={0.5} />
      </mesh>
    </Clickable>
  );
}

const PUFFS = [0, 1, 2, 3];

export function Steam({ at, size = 1 }: { at: Vec3; size?: number }) {
  const steam = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (journey.reduced) return;
    steam.current?.children.forEach((puff, i) => {
      const life = (clock.elapsedTime * 0.35 + i / PUFFS.length) % 1;
      puff.position.set(Math.sin((life + i) * 6) * 0.08, life * 0.7, 0);
      puff.scale.setScalar(Math.max(0.01, 1 - life));
    });
  });
  return (
    <group ref={steam} position={at} scale={size}>
      {PUFFS.map((i) => (
        <group key={i} position={[0, i * 0.14, 0]}>
          <Box at={[0, 0, 0]} size={[0.09, 0.09, 0.09]} color="#fff8ea" glow />
        </group>
      ))}
    </group>
  );
}
