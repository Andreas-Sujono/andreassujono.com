import { type ThreeEvent, useFrame } from '@react-three/fiber';
import { type ReactNode, useRef } from 'react';
import { type Group, MathUtils } from 'three';
import { focusAt, journey, type Stop } from '../journey/journey';
import { Box, type Vec3 } from './parts';

const DRAG_PX = 8;
const HOP_MS = 600;
const HOP_HEIGHT = 0.2;
const HOVER_SCALE = 1.08;

type ClickableProps = {
  at?: Vec3;
  // Objects inside a store only react once the camera is in there, not through closed doors.
  stop?: Stop;
  markerY?: number;
  isSelectable?: () => boolean;
  onSelect?: () => void;
  children: ReactNode;
};

const setCursor = (cursor: string) => {
  document.body.style.cursor = cursor;
};

export function Clickable(props: ClickableProps) {
  const { at = [0, 0, 0], stop, markerY, isSelectable, onSelect, children } = props;
  const group = useRef<Group>(null);
  const hovered = useRef(false);
  const clickedAt = useRef(Number.NEGATIVE_INFINITY);

  const enabled = () =>
    (!stop || focusAt(journey.u, stop) > 0.6) && (!isSelectable || isSelectable());

  useFrame((_, delta) => {
    if (!group.current) return;
    if (hovered.current && !enabled()) {
      hovered.current = false;
      setCursor('');
    }
    const progress = (performance.now() - clickedAt.current) / HOP_MS;
    const hopping = progress < 1 && !journey.reduced;
    const hop = hopping ? Math.abs(Math.sin(progress * Math.PI * 2)) * (1 - progress) : 0;
    group.current.position.y = at[1] + hop * HOP_HEIGHT;
    const scale = hovered.current ? HOVER_SCALE : 1;
    group.current.scale.setScalar(MathUtils.damp(group.current.scale.x, scale, 14, delta));
  });

  const onPointerOver = (event: ThreeEvent<PointerEvent>) => {
    if (!enabled()) return;
    event.stopPropagation();
    hovered.current = true;
    setCursor('pointer');
  };

  const onPointerOut = () => {
    if (!hovered.current) return;
    hovered.current = false;
    setCursor('');
  };

  const onClick = (event: ThreeEvent<MouseEvent>) => {
    if (!enabled() || event.delta > DRAG_PX) return;
    event.stopPropagation();
    clickedAt.current = performance.now();
    onSelect?.();
  };

  return (
    <group
      ref={group}
      position={at}
      onClick={onClick}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
    >
      {children}
      {markerY !== undefined && <Marker y={markerY} />}
    </group>
  );
}

function Marker({ y }: { y: number }) {
  const marker = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!marker.current || journey.reduced) return;
    marker.current.position.y = y + Math.sin(clock.elapsedTime * 3) * 0.05;
    marker.current.rotation.y = clock.elapsedTime * 1.5;
  });
  return (
    <group ref={marker} position={[0, y, 0]}>
      <Box at={[0, 0, 0]} size={[0.11, 0.11, 0.11]} rotation={[0.6, 0, 0.78]} color="#ffd36e" glow />
    </group>
  );
}
