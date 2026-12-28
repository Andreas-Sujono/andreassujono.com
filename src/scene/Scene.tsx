import { Canvas, useFrame } from '@react-three/fiber';
import { useLayoutEffect, useRef, useState } from 'react';
import { MathUtils } from 'three';
import { ARCADE, CAFE, journey, RAMEN } from '../journey/journey';
import { ArcadeInterior } from './Arcade';
import { Atmosphere } from './Atmosphere';
import { CameraRig, FOV } from './CameraRig';
import { CafeInterior, RamenInterior } from './Interiors';
import { Life } from './Life';
import { Player } from './Player';
import { Store } from './Store';
import { Street } from './Street';

// Rendering at a fraction of the screen size gives the pixel look and keeps the GPU load low.
const pixelSizeFor = (width: number) => (width >= 900 ? 2 : 1.5);

export default function Scene({ onReady }: { onReady: () => void }) {
  const [pixelSize] = useState(() => pixelSizeFor(window.innerWidth));
  return (
    <Canvas
      flat
      dpr={1 / pixelSize}
      gl={{ antialias: false }}
      camera={{ fov: FOV, near: 0.1, far: 140, position: [0, 3, 10] }}
    >
      <ScrollDriver />
      <Atmosphere />
      <CameraRig />
      <Street />
      <Store
        stop={RAMEN}
        theme={{
          sign: 'らーめん',
          accent: '#c23a28',
          wall: '#e2c79a',
          floor: '#8a5a3c',
          wood: '#5a3324',
          light: '#ffd09a',
          chimney: true,
        }}
      >
        <RamenInterior />
      </Store>
      <Store
        stop={ARCADE}
        theme={{
          sign: 'ゲームセンター',
          accent: '#2f5d62',
          wall: '#3a4670',
          floor: '#59627f',
          wood: '#2b3350',
          light: '#cfe0ff',
        }}
      >
        <ArcadeInterior />
      </Store>
      <Store
        stop={CAFE}
        theme={{
          sign: 'くま喫茶',
          accent: '#8a5636',
          wall: '#a9bfa8',
          floor: '#b98a5e',
          wood: '#4a3226',
          light: '#ffdca8',
        }}
      >
        <CafeInterior />
      </Store>
      <Player />
      <Life />
      <ReadySignal onReady={onReady} />
    </Canvas>
  );
}

// By the third frame the scene has been drawn and the title tilt is in place.
const READY_FRAME = 3;

function ReadySignal({ onReady }: { onReady: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === READY_FRAME) onReady();
  });
  return null;
}

function ScrollDriver() {
  useLayoutEffect(() => {
    journey.u = journey.target;
  }, []);

  useFrame((_, delta) => {
    journey.u = journey.reduced
      ? journey.target
      : MathUtils.damp(journey.u, journey.target, 6, Math.min(delta, 0.1));
  });
  return null;
}
