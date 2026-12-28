import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { MathUtils, PerspectiveCamera, Vector3 } from 'three';
import { focusAt, journey, playerAt, START, STOPS } from '../journey/journey';

export const FOV = 35;

const HALF_FOV = Math.tan(MathUtils.degToRad(FOV / 2));
// Matches the max-aspect-ratio: 9/10 breakpoint in styles.css, where panels move to the bottom.
const PORTRAIT_ASPECT = 0.9;
const PANEL_SHIFT = { x: -0.22, y: 0.16 };
const PORTRAIT_SHARE = 0.66;
// The opening puts the title in the sky, so its scene sits in the lower half of the screen.
const TITLE_SHIFT = -0.2;
// Phones: the canvas also reaches behind the address bar, so the scene sits higher and smaller.
const PORTRAIT_TITLE = { height: 11, shift: -0.155 };
// How far the opening camera stands to the side, so it shares the street's side view.
const TITLE_SIDE = 0.18;

// Hands the camera angle to styles.css, which tilts the title and top bar to match the street.
function createTiltWriter() {
  let written = '';
  return (yaw: number, viewportHeight: number) => {
    const degrees = MathUtils.radToDeg(yaw).toFixed(2);
    const depth = Math.round(viewportHeight / (2 * HALF_FOV));
    const next = `${degrees}|${depth}`;
    if (next === written) return;
    written = next;
    const { style } = document.documentElement;
    style.setProperty('--view-yaw', `${degrees}deg`);
    style.setProperty('--view-depth', `${depth}px`);
  };
}

export function CameraRig() {
  const writeTilt = useRef(createTiltWriter());
  const vectors = useRef({ position: new Vector3(), target: new Vector3(), next: new Vector3() });

  useFrame(({ camera, size }) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const { position, target, next } = vectors.current;
    const aspect = size.width / size.height;
    const portrait = aspect <= PORTRAIT_ASPECT;
    const { x } = playerAt(journey.u);

    const streetDistance = Math.max(6.8, 5 / aspect) / (2 * HALF_FOV);
    position.set(x - 1.4, 3.1, streetDistance);
    target.set(x + 0.8, 2.1, -1.5);

    let shiftX = 0;
    let shiftY = 0;
    for (const stop of STOPS) {
      const amount = focusAt(journey.u, stop);
      if (amount <= 0) continue;
      const { focus } = stop;
      const titled = stop === START;
      const width = focus.w / (portrait || titled ? 0.94 : 0.56);
      const portraitHeight = titled ? PORTRAIT_TITLE.height : focus.h / PORTRAIT_SHARE;
      const height = portrait ? portraitHeight : focus.h;
      const distance = Math.max(height, width / aspect) / (2 * HALF_FOV);
      const side = titled ? distance * TITLE_SIDE : 0;
      position.lerp(next.set(focus.x - side, focus.y, focus.z + distance), amount);
      target.lerp(next.set(focus.x, focus.y, focus.z), amount);
      if (titled) shiftY = (portrait ? PORTRAIT_TITLE.shift : TITLE_SHIFT) * amount;
      else if (portrait) shiftY = PANEL_SHIFT.y * amount;
      else shiftX = PANEL_SHIFT.x * amount;
    }

    camera.position.copy(position);
    camera.lookAt(target);
    writeTilt.current(Math.atan2(target.x - position.x, position.z - target.z), size.height);
    camera.setViewOffset(
      size.width,
      size.height,
      shiftX * size.width,
      shiftY * size.height,
      size.width,
      size.height,
    );
  });

  return null;
}
