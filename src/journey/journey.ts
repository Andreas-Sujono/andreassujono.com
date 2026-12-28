// The whole walk is a pure function of `u`, the scroll distance in viewport heights.
// Sections in App.tsx use the same `units`, so the 3D street and the text stay in step.

export type StopId = 'start' | 'ramen' | 'arcade' | 'cafe' | 'shrine';

export type Focus = { x: number; y: number; z: number; w: number; h: number };

export type Stop = {
  id: StopId;
  label: string;
  start: number;
  units: number;
  view: number;
  x: number;
  focus: Focus;
  stand: { dx: number; z: number };
};

export const STOPS: Stop[] = [
  {
    id: 'start',
    label: 'Start',
    start: 0,
    units: 1.5,
    view: 0,
    x: 0,
    focus: { x: 0, y: 2.2, z: 0, w: 4.4, h: 9.6 },
    stand: { dx: 0, z: 0 },
  },
  {
    id: 'ramen',
    label: 'Experience',
    start: 1.5,
    units: 3,
    view: 3,
    x: 16,
    focus: { x: 16, y: 1.8, z: -8.9, w: 3.2, h: 3.8 },
    stand: { dx: -1.35, z: -6.6 },
  },
  {
    id: 'arcade',
    label: 'Project 1',
    start: 4.5,
    units: 3,
    view: 6,
    x: 32,
    focus: { x: 32, y: 1.7, z: -7.4, w: 2.6, h: 3.2 },
    stand: { dx: -1.35, z: -6.6 },
  },
  {
    id: 'cafe',
    label: 'Project 2',
    start: 7.5,
    units: 3,
    view: 9,
    x: 48,
    focus: { x: 48, y: 1.7, z: -7.9, w: 4.2, h: 3.6 },
    stand: { dx: -1.9, z: -6.6 },
  },
  {
    id: 'shrine',
    label: 'Contact',
    start: 10.5,
    units: 2,
    view: 11.5,
    x: 64,
    focus: { x: 64, y: 2.4, z: -4, w: 5, h: 7.4 },
    stand: { dx: 0, z: -1.2 },
  },
];

export const [START, RAMEN, ARCADE, CAFE, SHRINE] = STOPS;

export const TOTAL_UNITS = 12.5;
export const STORE_FRONT_Z = -3;

export const journey = { target: 0, u: 0, reduced: false };

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

const smooth = (n: number) => n * n * (3 - 2 * n);

export const ramp = (u: number, from: number, to: number) =>
  smooth(clamp01((u - from) / (to - from)));

const hold = (u: number, inA: number, inB: number, outA: number, outB: number) =>
  ramp(u, inA, inB) * (1 - ramp(u, outA, outB));

const isStore = (stop: Stop) => stop.id !== 'start' && stop.id !== 'shrine';

export function doorOpenAt(u: number, stop: Stop) {
  const s = stop.start;
  return hold(u, s + 0.4, s + 0.8, s + 2.35, s + 2.6);
}

function enterAt(u: number, stop: Stop) {
  const s = stop.start;
  return hold(u, s + 0.65, s + 1.15, s + 1.95, s + 2.4);
}

export function focusAt(u: number, stop: Stop) {
  const s = stop.start;
  if (stop.id === 'start') return 1 - ramp(u, 0.1, 1);
  if (stop.id === 'shrine') return ramp(u, s + 0.2, s + 0.8);
  return hold(u, s + 0.7, s + 1.2, s + 1.95, s + 2.45);
}

const WALK_KEYS: [number, number][] = STOPS.flatMap((stop): [number, number][] => {
  if (stop.id === 'start') return [[0.15, stop.x]];
  if (stop.id === 'shrine') return [[stop.start + 0.5, stop.x]];
  return [
    [stop.start + 0.6, stop.x],
    [stop.start + 2.4, stop.x],
  ];
});

function streetX(u: number) {
  for (let i = 1; i < WALK_KEYS.length; i++) {
    const [fromU, fromX] = WALK_KEYS[i - 1];
    const [toU, toX] = WALK_KEYS[i];
    if (u <= toU) return fromX + (toX - fromX) * clamp01((u - fromU) / (toU - fromU));
  }
  return WALK_KEYS[WALK_KEYS.length - 1][1];
}

export function playerAt(u: number) {
  let x = streetX(u);
  let z = 0;
  for (const stop of STOPS) {
    if (isStore(stop)) {
      const enter = enterAt(u, stop);
      x += enter * stop.stand.dx;
      z += enter * stop.stand.z;
    } else if (stop.id === 'shrine') {
      z += ramp(u, stop.start + 0.4, stop.start + 0.8) * stop.stand.z;
    }
  }
  return { x, z };
}

export function activeStopAt(u: number) {
  return STOPS.findIndex((stop) => {
    if (stop.id === 'start') return u < 0.8;
    if (stop.id === 'shrine') return u > stop.start + 0.5;
    return u > stop.start + 0.95 && u < stop.start + 2.1;
  });
}

// Reduced motion: no walking, the scene cuts straight to the nearest stop.
export function nearestStopIndex(u: number) {
  let index = 0;
  STOPS.forEach((stop, i) => {
    if (u >= stop.start - 0.5) index = i;
  });
  return index;
}

export const dayAt = (u: number) => clamp01(u / 11);
