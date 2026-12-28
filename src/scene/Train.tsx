import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { type Group, MeshLambertMaterial } from 'three';
import { dayAt, journey, ramp } from '../journey/journey';
import { Clickable } from './Clickable';
import { Box, planeGeometry, Sign } from './parts';
import { paintTexture } from './textures';

const TRACK = { z: -11, y: 3.1, left: -66, right: 54 };
const CAR = { length: 10, height: 2.75, px: 120, py: 33 };
const CARS = [0, 1, 2];
const RUN = { from: 50, to: -64, speed: 4.2, startAt: 56 };
const PILLARS = Array.from({ length: 20 }, (_, i) => TRACK.left + 3 + i * 6);

const WINDOWS = [18, 29, 52, 63, 86, 97];
const DOORS = [40, 74, 108];

type Rect = (color: string, x: number, y: number, w: number, h: number) => void;

function paintCar(rect: Rect, lead: boolean) {
  const start = lead ? 5 : 1;
  // Roof with air conditioners.
  rect('#5b6072', start + 3, 4, 112 - start, 3);
  rect('#747a8e', start + 3, 4, 112 - start, 1);
  for (const x of [22, 56, 90]) {
    rect('#8f95a8', x, 1, 16, 3);
    rect('#5b6072', x + 2, 2, 12, 1);
  }
  // Body: cream over vermilion with a thin gold line.
  rect('#f4e9d0', start, 7, 118 - start, 13);
  rect('#fff8ea', start, 7, 118 - start, 1);
  rect('#d79a2b', start, 19, 118 - start, 1);
  rect('#c23a28', start, 20, 118 - start, 6);
  rect('#8f2a22', start, 25, 118 - start, 1);
  for (const x of WINDOWS) {
    rect('#5a3324', x - 1, 9, 10, 9);
    rect('#7fb0bd', x, 10, 8, 7);
    rect('#b9dbe0', x, 10, 3, 2);
    rect('#f4e9d0', x, 10, 1, 4);
    rect('#f4e9d0', x + 7, 10, 1, 4);
  }
  // A few passengers.
  for (const x of [20, 54, 89, 99]) {
    rect('#241f2e', x, 13, 3, 2);
    rect('#eebc93', x, 14, 3, 1);
    rect('#2f5d62', x - 1, 15, 5, 2);
  }
  for (const x of DOORS) {
    rect('#8f2a22', x, 8, 9, 17);
    rect('#e2492f', x + 1, 9, 3, 15);
    rect('#e2492f', x + 5, 9, 3, 15);
    rect('#7fb0bd', x + 1, 11, 3, 5);
    rect('#7fb0bd', x + 5, 11, 3, 5);
  }
  if (lead) {
    rect('#f4e9d0', 3, 9, 2, 11);
    rect('#c23a28', 2, 19, 3, 7);
    rect('#2b3350', 4, 9, 9, 9);
    rect('#7fb0bd', 5, 10, 7, 7);
    rect('#ffe9a8', 2, 20, 3, 3);
    rect('#5b6072', 0, 24, 4, 2);
  }
  // Skirt, bogies and wheels.
  rect('#34344a', start + 3, 26, 112 - start, 2);
  for (const x of [14, 28, 84, 98]) {
    rect('#241f2e', x, 27, 7, 6);
    rect('#747a8e', x + 2, 29, 3, 2);
  }
  rect('#4a4a5e', 46, 28, 28, 3);
}

function paintLights(rect: Rect, lead: boolean) {
  for (const x of WINDOWS) rect('#ffcf7a', x, 10, 8, 7);
  for (const x of DOORS) {
    rect('#ffcf7a', x + 1, 11, 3, 5);
    rect('#ffcf7a', x + 5, 11, 3, 5);
  }
  if (lead) rect('#fff0b8', 2, 20, 3, 3);
}

function carMaterial(lead: boolean) {
  const paint = (painter: (rect: Rect, lead: boolean) => void, background?: string) =>
    paintTexture(CAR.px, CAR.py, (ctx, w, h) => {
      if (background) {
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, w, h);
      }
      painter((color, x, y, width, height) => {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, width, height);
      }, lead);
    });
  return new MeshLambertMaterial({
    map: paint(paintCar),
    emissiveMap: paint(paintLights, '#000000'),
    emissive: '#ffffff',
    emissiveIntensity: 0,
    alphaTest: 0.5,
  });
}

export function Railway() {
  const train = useRef<Group>(null);
  const materials = useMemo(() => ({ lead: carMaterial(true), car: carMaterial(false) }), []);

  useEffect(
    () => () => {
      materials.lead.dispose();
      materials.car.dispose();
    },
    [materials],
  );

  useFrame(({ camera, clock }) => {
    if (!train.current) return;
    const time = journey.reduced ? 0 : clock.elapsedTime;
    const travelled = (RUN.startAt + time * RUN.speed) % (RUN.from - RUN.to);
    train.current.position.x = RUN.from - travelled;
    train.current.position.y = TRACK.y + 0.12 + Math.abs(Math.sin(time * 7)) * 0.03;
    // The track ends behind the last building, so the train stays away from the shrine.
    train.current.visible = camera.position.x < 42;
    const night = ramp(dayAt(journey.u), 0.4, 0.8);
    materials.lead.emissiveIntensity = night;
    materials.car.emissiveIntensity = night;
  });

  return (
    <>
      <Track />
      <group ref={train} position={[0, TRACK.y, TRACK.z + 0.6]}>
        <Clickable>
          {CARS.map((i) => (
            <mesh
              key={i}
              geometry={planeGeometry}
              material={i === 0 ? materials.lead : materials.car}
              position={[i * CAR.length, CAR.height / 2, 0]}
              scale={[CAR.length, CAR.height, 1]}
            />
          ))}
          <Sign
            lines={['らーめん行']}
            width={72}
            height={16}
            size={12}
            background="#241f2e"
            color="#ffcf7a"
            at={[-2.05, 2.3, 0.03]}
            scale={[1.5, 0.33]}
            glow
          />
        </Clickable>
      </group>
    </>
  );
}

function Track() {
  const length = TRACK.right - TRACK.left;
  const middle = (TRACK.right + TRACK.left) / 2;
  return (
    <group position={[0, 0, TRACK.z]}>
      <Box at={[middle, TRACK.y - 0.25, 0]} size={[length, 0.5, 2.4]} color="#b7a894" />
      <Box at={[middle, TRACK.y - 0.05, 1.22]} size={[length, 0.14, 0.08]} color="#d8c9ae" />
      <Box at={[middle, TRACK.y + 0.05, 0.6]} size={[length, 0.08, 0.1]} color="#6d5c52" />
      {PILLARS.map((x) => (
        <Box key={x} at={[x, (TRACK.y - 0.5) / 2, 0]} size={[0.8, TRACK.y - 0.5, 1.4]} color="#a3947f" />
      ))}
    </group>
  );
}
