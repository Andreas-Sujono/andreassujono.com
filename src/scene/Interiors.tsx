import { useFrame } from '@react-three/fiber';
import { type ReactNode, useRef } from 'react';
import type { Group } from 'three';
import { EXPERIENCE, type ProductId } from '../content';
import { CAFE, journey, RAMEN } from '../journey/journey';
import { select, useSelection } from '../journey/selection';
import { Clickable } from './Clickable';
import { Lantern } from './Lantern';
import { Steam } from './Life';
import { Box, Sign, type Vec3 } from './parts';

const STOOLS = [-2.2, -0.4, 0.7, 1.8];

export function RamenInterior() {
  const { company: selected } = useSelection();
  return (
    <>
      {EXPERIENCE.companies.map(({ name, logo }, i) => (
        <Clickable
          key={name}
          at={[i % 2 ? 0.8 : -0.8, 3.1 - Math.floor(i / 2) * 0.42, -5.88]}
          stop={RAMEN}
          onSelect={() => select({ company: i })}
        >
          <Sign
            lines={[name]}
            logo={logo}
            width={120}
            height={30}
            size={15}
            background={selected === i ? '#ffd36e' : '#fff8ea'}
            color="#241f2e"
            border={selected === i ? '#c23a28' : '#8a5a34'}
            at={[0, 0, 0]}
            scale={[1.5, 0.375]}
          />
        </Clickable>
      ))}
      <Box at={[0, 0.45, -4.7]} size={[6, 0.9, 0.6]} color="#7a4630" />
      <Box at={[0, 0.94, -4.65]} size={[6.2, 0.1, 0.85]} color="#c98d52" />
      {STOOLS.map((x) => (
        <Clickable key={x} at={[x, 0, -3.85]} stop={RAMEN}>
          <Box at={[0, 0.5, 0]} size={[0.42, 0.1, 0.42]} color="#c23a28" />
          <Box at={[0, 0.24, 0]} size={[0.1, 0.48, 0.1]} color="#2a2a34" />
        </Clickable>
      ))}
      <Bowl at={[0.1, 1.08, -4.6]} />
      <Bowl at={[1.3, 1.08, -4.6]} />
      <Lantern at={[-2.6, 2.9, -4.6]} stop={RAMEN} />
      <Lantern at={[2.3, 2.9, -4.6]} stop={RAMEN} />
    </>
  );
}

function Bowl({ at }: { at: Vec3 }) {
  return (
    <Clickable at={at} stop={RAMEN}>
      <Box at={[0, 0, 0]} size={[0.46, 0.2, 0.46]} color="#c23a28" />
      <Box at={[0, 0.1, 0]} size={[0.38, 0.04, 0.38]} color="#f0c866" />
      <Box at={[0.06, 0.14, 0.04]} size={[0.14, 0.05, 0.14]} color="#fff8ea" />
      <Steam at={[0, 0.2, 0]} />
    </Clickable>
  );
}

const CUPS = [-2.6, -2.1, -1.6, 1.6, 2.1, 2.6];

export function CafeInterior() {
  return (
    <>
      <Box at={[0, 0.5, -4.4]} size={[5.6, 1, 0.7]} color="#6d4530" />
      <Box at={[0, 1.04, -4.35]} size={[5.8, 0.1, 0.9]} color="#e0b27a" />
      {[2.1, 2.7].map((y) => (
        <group key={y}>
          <Box at={[-2.1, y, -5.75]} size={[1.7, 0.08, 0.35]} color="#6d4530" />
          <Box at={[2.1, y, -5.75]} size={[1.7, 0.08, 0.35]} color="#6d4530" />
          {CUPS.map((x) => (
            <Clickable key={x} at={[x, y + 0.15, -5.7]} stop={CAFE}>
              <Box
                at={[0, 0, 0]}
                size={[0.2, 0.22, 0.2]}
                color={y > 2.5 ? '#f4e9d0' : '#c23a28'}
              />
            </Clickable>
          ))}
        </group>
      ))}

      <Product id="stay" at={[-1, 1.09, -4.25]} markerY={0.85}>
        <Box at={[0, 0.05, 0]} size={[0.5, 0.1, 0.3]} color="#4a3226" />
        <Box at={[-0.15, 0.35, 0]} size={[0.06, 0.6, 0.06]} color="#4a3226" />
        <Box at={[0, 0.62, 0]} size={[0.36, 0.06, 0.06]} color="#4a3226" />
        <Box at={[0.12, 0.47, 0.03]} size={[0.16, 0.2, 0.05]} color="#d79a2b" />
        <Box at={[0.12, 0.28, 0.03]} size={[0.05, 0.2, 0.05]} color="#d79a2b" />
      </Product>
      <Bear />
      <Product id="site" at={[0.72, 1.09, -4.25]} markerY={0.75}>
        <Box at={[0, 0.03, 0.05]} size={[0.68, 0.05, 0.42]} color="#c9ccd4" />
        <Box at={[0, 0.3, -0.16]} size={[0.68, 0.48, 0.04]} color="#2a2a34" />
        <Sign
          lines={['SITE']}
          width={64}
          height={42}
          background="#2f5d62"
          color="#fff8ea"
          at={[0, 0.3, -0.13]}
          scale={[0.6, 0.4]}
          glow
        />
      </Product>
      <Product id="pos" at={[1.55, 1.09, -4.25]} markerY={0.95}>
        <Box at={[0, 0.08, 0]} size={[0.24, 0.16, 0.2]} color="#2a2a34" />
        <Box at={[0, 0.44, 0]} size={[0.74, 0.62, 0.06]} color="#2a2a34" />
        <Sign
          lines={['POS', 'OPEN']}
          width={64}
          height={52}
          background="#fff8ea"
          color="#c23a28"
          at={[0, 0.44, 0.04]}
          scale={[0.66, 0.54]}
          glow
        />
      </Product>
      <Lantern at={[-1.8, 3, -4]} color="#ffd36e" stop={CAFE} />
      <Lantern at={[1.8, 3, -4]} color="#ffd36e" stop={CAFE} />
    </>
  );
}

type ProductProps = { id: ProductId; at: Vec3; markerY: number; children: ReactNode };

function Product({ id, at, markerY, children }: ProductProps) {
  return (
    <Clickable at={at} stop={CAFE} markerY={markerY} onSelect={() => select({ product: id })}>
      {children}
    </Clickable>
  );
}

const WAVE_MS = 1800;

function Bear() {
  const { product } = useSelection();
  const bear = useRef<Group>(null);
  const paw = useRef<Group>(null);
  const wavedAt = useRef(Number.NEGATIVE_INFINITY);
  const lastProduct = useRef(product);

  useFrame(({ clock }) => {
    if (!bear.current || !paw.current || journey.reduced) return;
    if (product !== lastProduct.current) {
      lastProduct.current = product;
      if (product === 'team') wavedAt.current = performance.now();
    }
    const time = clock.elapsedTime;
    // Waves when picked, and every so often to catch the eye.
    const waving = performance.now() - wavedAt.current < WAVE_MS || time % 6 < 1.4;
    bear.current.position.y = Math.sin(time * 2) * 0.03;
    paw.current.rotation.z = waving ? -2.4 + Math.sin(time * 11) * 0.35 : -0.25;
  });

  return (
    <Product id="team" at={[0, 0, -5.2]} markerY={2.98}>
      <group ref={bear}>
        <Box at={[0, 0.95, 0]} size={[1.15, 1.5, 0.7]} color="#8a5636" />
        <Box at={[0, 1, 0.37]} size={[0.8, 1.2, 0.06]} color="#2f5d62" />
        <Box at={[0, 2.1, 0.02]} size={[1.15, 0.9, 0.8]} color="#8a5636" />
        <Box at={[-0.45, 2.62, 0]} size={[0.32, 0.3, 0.25]} color="#8a5636" />
        <Box at={[0.45, 2.62, 0]} size={[0.32, 0.3, 0.25]} color="#8a5636" />
        <Box at={[0, 1.95, 0.46]} size={[0.5, 0.36, 0.14]} color="#d9ad7c" />
        <Box at={[0, 2.05, 0.55]} size={[0.18, 0.12, 0.06]} color="#241f2e" />
        <Box at={[-0.3, 2.25, 0.43]} size={[0.11, 0.13, 0.04]} color="#241f2e" />
        <Box at={[0.3, 2.25, 0.43]} size={[0.11, 0.13, 0.04]} color="#241f2e" />
        <group ref={paw} position={[-0.62, 1.5, 0.2]} rotation={[0, 0, -0.25]}>
          <Box at={[0, -0.35, 0]} size={[0.28, 0.8, 0.3]} color="#7a4a2e" />
        </group>
      </group>
    </Product>
  );
}
