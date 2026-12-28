import { type DemoFactory, prepareCanvas } from './useDemoLoop';

const COLORS = ['#ffd36e', '#ef6a4f', '#7cc9b5', '#f4e9d0'];

type Particle = { x: number; y: number; vx: number; vy: number; homeX: number; homeY: number; color: string };

function sampleText(text: string, width: number, height: number): Particle[] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];
  ctx.font = `${Math.min(width * 0.26, height * 0.5)}px "Dela Gothic One", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, width / 2, height / 2, width * 0.88);
  const { data } = ctx.getImageData(0, 0, width, height);
  const gap = Math.max(3, Math.round(width / 100));
  const particles: Particle[] = [];
  for (let y = 0; y < height; y += gap) {
    for (let x = 0; x < width; x += gap) {
      if (data[(y * width + x) * 4 + 3] < 128) continue;
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0,
        vy: 0,
        homeX: x,
        homeY: y,
        color: COLORS[Math.floor((x / width) * COLORS.length)],
      });
    }
  }
  return particles;
}

export const createParticles: DemoFactory = () => {
  let particles: Particle[] = [];
  let sampled = '';

  return (frame) => {
    const { pointer } = frame;
    const width = Math.round(frame.width);
    const height = Math.round(frame.height);
    const ctx = prepareCanvas(frame);
    if (!ctx) return;
    if (sampled !== `${width}x${height}`) {
      sampled = `${width}x${height}`;
      particles = sampleText('HELLO', width, height);
    }
    const reach = width * (pointer.down ? 0.26 : 0.15);
    const size = Math.max(2, width / 160);
    for (const particle of particles) {
      const dx = particle.x - pointer.x;
      const dy = particle.y - pointer.y;
      const distance = Math.hypot(dx, dy) || 1;
      if (pointer.inside && distance < reach) {
        const push = (1 - distance / reach) * 3.2;
        particle.vx += (dx / distance) * push;
        particle.vy += (dy / distance) * push;
      }
      particle.vx = (particle.vx + (particle.homeX - particle.x) * 0.045) * 0.86;
      particle.vy = (particle.vy + (particle.homeY - particle.y) * 0.045) * 0.86;
      particle.x += particle.vx;
      particle.y += particle.vy;
      ctx.fillStyle = particle.color;
      ctx.fillRect(particle.x, particle.y, size, size);
    }
  };
};

type Point = [number, number, number];

const DOTS: Point[] = Array.from({ length: 700 }, (_, i) => {
  const y = 1 - ((i + 0.5) / 700) * 2;
  const radius = Math.sqrt(1 - y * y);
  const angle = i * Math.PI * (3 - Math.sqrt(5));
  return [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
});

const city = (latitude: number, longitude: number): Point => {
  const lat = (latitude * Math.PI) / 180;
  const lon = (longitude * Math.PI) / 180;
  return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
};
const SINGAPORE = city(1.3, 103.8);
const CITIES = [
  city(35.7, 139.7),
  city(-6.2, 106.8),
  city(51.5, -0.1),
  city(37.8, -122.4),
  city(-33.9, 151.2),
];
const ARC_STEPS = 26;

function arcPoint(from: Point, to: Point, t: number): Point {
  const mixed = from.map((value, i) => value + (to[i] - value) * t);
  const length = Math.hypot(...mixed) || 1;
  const lift = (1 + Math.sin(t * Math.PI) * 0.28) / length;
  return [mixed[0] * lift, mixed[1] * lift, mixed[2] * lift];
}

export const createGlobe: DemoFactory = () => {
  let turn = -1.9;
  let tilt = 0.25;
  let speed = 0;
  let last: { x: number; y: number } | null = null;

  return (frame) => {
    const { width, height, time, still, pointer } = frame;
    const ctx = prepareCanvas(frame);
    if (!ctx) return;

    if (pointer.down && last) {
      speed = (pointer.x - last.x) * 0.012;
      tilt = Math.max(-1, Math.min(1, tilt + (pointer.y - last.y) * 0.008));
    } else {
      speed += ((still ? 0 : 0.005) - speed) * 0.04;
    }
    last = pointer.down ? { x: pointer.x, y: pointer.y } : null;
    turn += speed;

    const radius = Math.min(width, height) * 0.36;
    const project = ([x, y, z]: Point) => {
      const spunX = x * Math.cos(turn) + z * Math.sin(turn);
      const spunZ = z * Math.cos(turn) - x * Math.sin(turn);
      const tiltedY = y * Math.cos(tilt) - spunZ * Math.sin(tilt);
      const depth = spunZ * Math.cos(tilt) + y * Math.sin(tilt);
      return { x: width / 2 + spunX * radius, y: height / 2 - tiltedY * radius, depth };
    };
    const dot = (x: number, y: number, size: number) =>
      ctx.fillRect(x - size / 2, y - size / 2, size, size);

    for (const point of DOTS) {
      const { x, y, depth } = project(point);
      const front = (depth + 1) / 2;
      ctx.globalAlpha = 0.12 + front * 0.75;
      ctx.fillStyle = depth > 0 ? '#7cc9b5' : '#4a6a8a';
      dot(x, y, radius * (0.012 + front * 0.016));
    }

    CITIES.forEach((destination, index) => {
      const head = still ? 1 : (time * 0.45 + index * 0.23) % 1.5;
      for (let step = 0; step <= ARC_STEPS; step++) {
        const t = step / ARC_STEPS;
        const { x, y, depth } = project(arcPoint(SINGAPORE, destination, t));
        if (depth < -0.15) continue;
        const near = Math.max(0, 1 - Math.abs(head - t) * 5);
        ctx.globalAlpha = 0.35 + near * 0.65;
        ctx.fillStyle = near > 0.3 ? '#ffd36e' : '#ef6a4f';
        dot(x, y, radius * (0.02 + near * 0.035));
      }
    });
    ctx.globalAlpha = 1;
    for (const place of [SINGAPORE, ...CITIES]) {
      const { x, y, depth } = project(place);
      if (depth < 0) continue;
      ctx.fillStyle = '#fff8ea';
      dot(x, y, radius * 0.06);
    }
  };
};

const STRING_COUNT = 11;

export const createStrings: DemoFactory = () => {
  const strings = Array.from({ length: STRING_COUNT }, () => ({
    offset: 0,
    velocity: 0,
    at: 0.5,
    held: false,
  }));
  let lastX: number | null = null;

  return (frame) => {
    const { width, height, pointer } = frame;
    const ctx = prepareCanvas(frame);
    if (!ctx) return;
    const gap = width / (STRING_COUNT + 1);
    const limit = gap * 1.5;

    strings.forEach((string, i) => {
      const restX = gap * (i + 1);
      const pulled = pointer.x - restX;
      const crossed = lastX !== null && (lastX - restX) * pulled <= 0 && lastX !== pointer.x;
      if (pointer.inside && crossed) string.held = true;
      if (!pointer.inside || Math.abs(pulled) > limit) string.held = false;

      if (string.held) {
        string.offset = pulled;
        string.velocity = 0;
        string.at = Math.min(0.9, Math.max(0.1, pointer.y / height));
      } else {
        string.velocity = (string.velocity - string.offset * 0.32) * 0.955;
        string.offset += string.velocity;
      }

      const energy = Math.min(1, Math.abs(string.offset) / limit);
      ctx.strokeStyle = COLORS[i % COLORS.length];
      ctx.globalAlpha = 0.65 + energy * 0.35;
      ctx.lineWidth = Math.max(2, width / 150) * (1 + energy);
      ctx.beginPath();
      ctx.moveTo(restX, 0);
      ctx.quadraticCurveTo(restX + string.offset * 2, height * string.at, restX, height);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    lastX = pointer.inside ? pointer.x : null;
  };
};
