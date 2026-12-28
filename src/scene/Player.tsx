import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group, Mesh, MeshLambertMaterial } from 'three';
import { journey, playerAt } from '../journey/journey';
import { Clickable } from './Clickable';
import { planeGeometry } from './parts';
import { createPersonFrames, type Facing } from './sprites';

export const PERSON = { height: 1.5, width: 1 };
const STEPS_PER_METRE = 2.4;
const MOVING = 0.05;
// Every few idle seconds the character glances left, then right.
const GLANCE = { every: 7, start: 4.4, turn: 5.3, end: 6.2 };

function facingFor(velocityX: number, velocityZ: number, z: number): Facing {
  const idle = Math.hypot(velocityX, velocityZ) < MOVING;
  if (idle) return z < -1 ? 'back' : 'front';
  if (Math.abs(velocityX) > Math.abs(velocityZ)) return 'side';
  return velocityZ < 0 ? 'back' : 'front';
}

export function Player() {
  const frames = useMemo(() => createPersonFrames(), []);
  const group = useRef<Group>(null);
  const body = useRef<Mesh>(null);
  const material = useRef<MeshLambertMaterial>(null);
  const walk = useRef({ ...playerAt(journey.u), distance: 0, idleFor: 0 });

  useFrame((_, rawDelta) => {
    if (!group.current || !body.current || !material.current) return;
    const delta = Math.max(rawDelta, 0.001);
    const { x, z } = playerAt(journey.u);
    const dx = x - walk.current.x;
    const dz = z - walk.current.z;
    const moving = !journey.reduced && Math.hypot(dx, dz) / delta >= MOVING;
    const distance = moving ? walk.current.distance + Math.hypot(dx, dz) : 0;
    const idleFor = moving || journey.reduced ? 0 : walk.current.idleFor + delta;
    walk.current = { x, z, distance, idleFor };

    const glance = idleFor % GLANCE.every;
    const glancing = glance > GLANCE.start && glance < GLANCE.end;
    const facing = glancing
      ? 'side'
      : facingFor(moving ? dx / delta : 0, moving ? dz / delta : 0, z);
    const mirrored = glancing ? glance < GLANCE.turn : facing === 'side' && dx < 0;
    const frame = Math.floor(distance * STEPS_PER_METRE) % 4;
    const height = PERSON.height * (1 + Math.sin(idleFor * 2.6) * 0.018);

    material.current.map = frames[facing][frame];
    body.current.scale.set(mirrored ? -PERSON.width : PERSON.width, height, 1);
    body.current.position.y = height / 2 + (frame % 2 ? 0.05 : 0.02);
    group.current.position.set(x, 0, z);
  });

  return (
    <group ref={group}>
      <Clickable>
        <mesh ref={body} geometry={planeGeometry} scale={[PERSON.width, PERSON.height, 1]}>
          <meshLambertMaterial ref={material} map={frames.front[0]} alphaTest={0.5} />
        </mesh>
      </Clickable>
      <PersonShadow />
    </group>
  );
}

export function PersonShadow() {
  return (
    <mesh
      geometry={planeGeometry}
      position={[0, 0.06, 0.05]}
      rotation={[-Math.PI / 2, 0, 0]}
      scale={[0.8, 0.4, 1]}
    >
      <meshBasicMaterial color="#10131f" transparent opacity={0.35} depthWrite={false} />
    </mesh>
  );
}
