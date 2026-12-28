import { type ReactNode, useRef } from 'react';
import type { MachineId } from '../../content';
import { createGlobe, createParticles, createStrings } from './canvasDemos';
import { type DemoFactory, useDemoLoop } from './useDemoLoop';

export const DEMOS: Record<MachineId, () => ReactNode> = {
  holo: () => <HoloCard />,
  particles: () => <CanvasDemo create={createParticles} />,
  globe: () => <CanvasDemo create={createGlobe} />,
  dock: () => <Dock />,
  strings: () => <CanvasDemo create={createStrings} />,
};

function CanvasDemo({ create }: { create: DemoFactory }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useDemoLoop(ref, create);
  return <canvas ref={ref} className="demo-canvas" />;
}

const createHolo: DemoFactory = () => {
  let x = 0.5;
  let y = 0.5;
  return ({ element, width, height, pointer }) => {
    const targetX = pointer.inside ? pointer.x / width : 0.5;
    const targetY = pointer.inside ? pointer.y / height : 0.5;
    x += (targetX - x) * 0.12;
    y += (targetY - y) * 0.12;
    element.style.setProperty('--x', x.toFixed(3));
    element.style.setProperty('--y', y.toFixed(3));
  };
};

function HoloCard() {
  const ref = useRef<HTMLDivElement>(null);
  useDemoLoop(ref, createHolo);
  return (
    <div ref={ref} className="holo">
      <div className="holo-card">
        <div className="holo-art">
          <span className="holo-sun" />
          <span className="holo-mountain" />
          <span className="holo-snow" />
        </div>
        <div className="holo-name">
          <span>富士</span>
          <span>HP 3776</span>
        </div>
        <span className="holo-foil" />
        <span className="holo-glare" />
      </div>
    </div>
  );
}

const TILES = ['月', '火', '水', '木', '金', '土', '日'];
const MAX_SWELL = 0.95;

const createDock: DemoFactory = () => {
  const swells = TILES.map(() => ({ value: 0, velocity: 0 }));
  return ({ element, width, pointer }) => {
    const tiles = element.children;
    const step = width / (TILES.length + 1);
    swells.forEach((swell, i) => {
      const distance = Math.abs(pointer.x - step * (i + 1)) / step;
      const closeness = pointer.inside ? Math.max(0, 1 - distance / 2.4) : 0;
      const target = closeness * closeness * MAX_SWELL + (pointer.down && distance < 0.5 ? 0.35 : 0);
      swell.velocity = (swell.velocity + (target - swell.value) * 0.16) * 0.74;
      swell.value += swell.velocity;
      const tile = tiles[i] as HTMLElement;
      tile.style.flexGrow = String(1 + swell.value * 1.5);
      tile.style.translate = `0 ${-swell.value * 34}%`;
    });
  };
};

function Dock() {
  const ref = useRef<HTMLDivElement>(null);
  useDemoLoop(ref, createDock);
  return (
    <div ref={ref} className="dock">
      {TILES.map((tile) => (
        <span key={tile} className="dock-tile">
          {tile}
        </span>
      ))}
    </div>
  );
}
