import { type ThreeEvent, useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { type Group, MathUtils, Vector3 } from 'three';
import { PROJECT_ONE } from '../content';
import { ARCADE, clamp01, focusAt, journey, STORE_FRONT_Z } from '../journey/journey';
import { screenFrame } from '../journey/screenFrame';
import { stepMachine, useSelection, wrapIndex } from '../journey/selection';
import { Clickable } from './Clickable';
import { Box, Sign } from './parts';

const { machines } = PROJECT_ONE;
const COLORS = ['#c23a28', '#2f5d62', '#d79a2b', '#5a6aa8', '#8a5636'];
const SPACING = 2.3;
const ROW_Z = -4.95;
const SCREEN = { width: 1.7, height: 1.275, y: 1.75, z: 0.49 };
const DRAG_PER_MACHINE = 260;
const SWIPE_PX = 50;

const row = { position: 0, drag: 0 };

// Shortest signed distance from the front machine, so the row loops both ways.
const offsetOf = (index: number) =>
  wrapIndex(index - row.position + machines.length / 2, machines.length) - machines.length / 2;

export function ArcadeInterior() {
  const { machine } = useSelection();
  const stopDrag = useRef<(() => void) | null>(null);

  useEffect(() => () => stopDrag.current?.(), []);

  useFrame((_, delta) => {
    row.position = journey.reduced
      ? machine
      : MathUtils.damp(row.position, machine + row.drag, 11, Math.min(delta, 0.1));
  });

  const startDrag = (event: ThreeEvent<PointerEvent>) => {
    if (stopDrag.current || focusAt(journey.u, ARCADE) < 0.6) return;
    const startX = event.nativeEvent.clientX;
    const move = (moved: PointerEvent) => {
      row.drag = MathUtils.clamp((startX - moved.clientX) / DRAG_PER_MACHINE, -1, 1);
    };
    const stop = () => {
      row.drag = 0;
      stopDrag.current = null;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', stop);
    };
    const release = (released: PointerEvent) => {
      const distance = startX - released.clientX;
      stop();
      if (Math.abs(distance) > SWIPE_PX) stepMachine(Math.sign(distance));
    };
    stopDrag.current = stop;
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', stop);
  };

  return (
    <group onPointerDown={startDrag}>
      <Box at={[0, 1.8, -5.9]} size={[6.9, 3.5, 0.05]} color="#2b3350" />
      <Box at={[0, 0.06, -3]} size={[6.8, 0.04, 5.8]} color="#4a5375" />
      {machines.map(({ id, name }, i) => (
        <Machine key={id} index={i} name={name} color={COLORS[i % COLORS.length]} />
      ))}
      <ScreenTracker />
    </group>
  );
}

function Machine({ index, name, color }: { index: number; name: string; color: string }) {
  const group = useRef<Group>(null);

  useFrame(() => {
    if (!group.current) return;
    const offset = offsetOf(index);
    const distance = Math.abs(offset);
    const scale = clamp01((1.6 - distance) / 0.6);
    group.current.visible = scale > 0.01;
    group.current.scale.setScalar(Math.max(scale, 0.01));
    group.current.position.set(offset * SPACING, 0, ROW_Z - Math.min(distance, 1) * 0.3);
    group.current.rotation.y = MathUtils.clamp(-offset, -1, 1) * 0.3;
  });

  const stepsAway = () => Math.round(offsetOf(index));

  return (
    <group ref={group}>
      <Clickable
        stop={ARCADE}
        isSelectable={() => stepsAway() !== 0}
        onSelect={() => stepMachine(stepsAway())}
      >
        <Box at={[0, 1.4, 0]} size={[1.92, 2.8, 0.9]} color={color} />
        <Box at={[0, SCREEN.y, 0.455]} size={[1.82, 1.4, 0.03]} color="#17171f" />
        <Sign
          lines={[name]}
          width={128}
          height={96}
          background="#12243a"
          color="#ffd36e"
          at={[0, SCREEN.y, SCREEN.z]}
          scale={[SCREEN.width, SCREEN.height]}
          glow
        />
        <Sign
          lines={[name.toUpperCase()]}
          width={150}
          height={22}
          size={15}
          background="#fff3cf"
          color="#c23a28"
          at={[0, 2.62, 0.47]}
          scale={[1.8, 0.264]}
          glow
        />
        <Box at={[0, 0.96, 0.66]} size={[1.92, 0.12, 0.56]} color="#2b3350" />
        <Box at={[-0.6, 1.09, 0.7]} size={[0.07, 0.18, 0.07]} color="#f4e9d0" />
        <Box at={[-0.6, 1.2, 0.7]} size={[0.15, 0.15, 0.15]} color="#e2492f" />
        <Box at={[0.35, 1.05, 0.74]} size={[0.15, 0.06, 0.15]} color="#f4e9d0" />
        <Box at={[0.65, 1.05, 0.7]} size={[0.15, 0.06, 0.15]} color="#ffd36e" />
        <Box at={[0.3, 0.45, 0.46]} size={[0.4, 0.45, 0.03]} color="#17171f" />
        <Box at={[0.3, 0.5, 0.48]} size={[0.08, 0.14, 0.02]} color="#ffd36e" glow />
      </Clickable>
    </group>
  );
}

// Lines the page element up with the front machine's screen.
function ScreenTracker() {
  const corners = useRef({ topLeft: new Vector3(), bottomRight: new Vector3() });

  useFrame(({ camera, size }) => {
    const { element } = screenFrame;
    if (!element) return;
    const offset = row.position - Math.round(row.position);
    const settled = focusAt(journey.u, ARCADE) > 0.985 && Math.abs(offset) < 0.03;
    element.dataset.shown = String(settled);
    if (!settled) return;

    camera.updateMatrixWorld();
    const { topLeft, bottomRight } = corners.current;
    const x = ARCADE.x - offset * SPACING;
    const z = STORE_FRONT_Z + ROW_Z + SCREEN.z;
    topLeft.set(x - SCREEN.width / 2, SCREEN.y + SCREEN.height / 2, z).project(camera);
    bottomRight.set(x + SCREEN.width / 2, SCREEN.y - SCREEN.height / 2, z).project(camera);
    const left = ((topLeft.x + 1) / 2) * size.width;
    const top = ((1 - topLeft.y) / 2) * size.height;
    element.style.left = `${left}px`;
    element.style.top = `${top}px`;
    element.style.width = `${((bottomRight.x + 1) / 2) * size.width - left}px`;
    element.style.height = `${((1 - bottomRight.y) / 2) * size.height - top}px`;
  });

  return null;
}
