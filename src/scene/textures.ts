import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, NearestFilter, RepeatWrapping, SRGBColorSpace } from 'three';

const SIGN_FONT = '"Dela Gothic One", sans-serif';

// Text is drawn larger than the sign's own units so letters stay smooth next to the pixel art.
const TEXT_SCALE = 4;

type Paint = (ctx: CanvasRenderingContext2D, width: number, height: number) => void;

export function paintTexture(width: number, height: number, paint: Paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) paint(ctx, width, height);
  const texture = new CanvasTexture(canvas);
  texture.magFilter = NearestFilter;
  texture.minFilter = NearestFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export type SignOptions = {
  lines: string[];
  // Replaces the text once the image has loaded.
  logo?: string;
  width: number;
  height: number;
  background: string;
  color: string;
  size?: number;
  border?: string;
};

function textTexture(width: number, height: number, paint: Paint) {
  const texture = paintTexture(width * TEXT_SCALE, height * TEXT_SCALE, (ctx) => {
    ctx.scale(TEXT_SCALE, TEXT_SCALE);
    paint(ctx, width, height);
  });
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  return texture;
}

const images = new Map<string, HTMLImageElement>();

function cachedImage(url: string) {
  let image = images.get(url);
  if (!image) {
    image = new Image();
    image.src = url;
    images.set(url, image);
  }
  return image;
}

export function signTexture(options: SignOptions) {
  const { lines, logo, background, color, border, size = 16 } = options;
  const texture: CanvasTexture = textTexture(options.width, options.height, (ctx, w, h) => {
    const paintBoard = () => {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, w, h);
      if (!border) return;
      ctx.strokeStyle = border;
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, w - 2, h - 2);
    };
    paintBoard();
    if (logo) {
      const image = cachedImage(logo);
      const paintLogo = () => {
        const { naturalWidth, naturalHeight } = image;
        const scale = Math.min((w - 16) / naturalWidth, (h - 8) / naturalHeight);
        const width = naturalWidth * scale;
        const height = naturalHeight * scale;
        ctx.drawImage(image, (w - width) / 2, (h - height) / 2, width, height);
      };
      if (image.naturalWidth > 0) {
        paintLogo();
        return;
      }
      const onLoad = () => {
        paintBoard();
        paintLogo();
        texture.needsUpdate = true;
      };
      image.addEventListener('load', onLoad, { once: true });
    }
    ctx.fillStyle = color;
    ctx.font = `${size}px ${SIGN_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((line, i) => {
      const y = h / 2 + (i - (lines.length - 1) / 2) * size;
      ctx.fillText(line, Math.round(w / 2), Math.round(y), w - 6);
    });
  });
  return texture;
}

export function spriteTexture(rows: string[], palette: Record<string, string>) {
  return paintTexture(rows[0].length, rows.length, (ctx) => {
    rows.forEach((row, y) => {
      [...row].forEach((key, x) => {
        const color = palette[key];
        if (!color) return;
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, 1);
      });
    });
  });
}

function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

export function facadeTextures(seed: number, wall: string) {
  const columns = 4;
  const rows = 4;
  const cell = 16;
  const paint = (night: boolean) =>
    paintTexture(columns * cell, rows * cell, (ctx, w, h) => {
      const random = seeded(seed);
      ctx.fillStyle = night ? '#000000' : wall;
      ctx.fillRect(0, 0, w, h);
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const x = column * cell + 3;
          const y = row * cell + 3;
          const lit = random() > 0.55;
          if (night) {
            if (!lit) continue;
            ctx.fillStyle = '#ffc46b';
            ctx.fillRect(x, y, 10, 9);
          } else {
            ctx.fillStyle = '#2b3350';
            ctx.fillRect(x - 1, y - 1, 12, 11);
            ctx.fillStyle = '#7f9bb0';
            ctx.fillRect(x, y, 10, 9);
          }
          ctx.fillStyle = night ? '#000000' : '#2b3350';
          ctx.fillRect(x + 4, y, 1, 9);
        }
      }
    });
  return { map: paint(false), emissiveMap: paint(true) };
}

export function skylineTexture() {
  return paintTexture(320, 64, (ctx, w, h) => {
    const random = seeded(77);
    ctx.fillStyle = '#e4e4e4';
    for (let x = 60; x < 220; x++) {
      const slope = Math.abs(x - 140) / 80;
      const top = Math.round(8 + 46 * slope ** 0.8);
      ctx.fillRect(x, Math.max(top, 11), 1, h);
    }
    ctx.fillStyle = '#ffffff';
    for (let x = 128; x < 153; x++) {
      const drip = 6 + ((x * 7) % 5);
      const slope = Math.abs(x - 140) / 80;
      ctx.fillRect(x, Math.max(Math.round(8 + 46 * slope ** 0.8), 11), 1, drip);
    }
    ctx.fillStyle = '#a9a9b4';
    let x = 0;
    while (x < w) {
      const width = 6 + Math.floor(random() * 14);
      const height = 10 + Math.floor(random() * 18);
      ctx.fillRect(x, h - height, width, height);
      x += width;
    }
  });
}

export function shojiTexture() {
  return paintTexture(56, 50, (ctx, w, h) => {
    ctx.fillStyle = '#5a3324';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f2dfb4';
    for (let x = 3; x < w - 6; x += 13) {
      for (let y = 3; y < 34; y += 11) ctx.fillRect(x, y, 11, 9);
    }
  });
}

export function roadTexture() {
  const texture = paintTexture(32, 32, (ctx, w, h) => {
    const random = seeded(9);
    ctx.fillStyle = '#7d7f8c';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = random() > 0.5 ? '#747683' : '#878996';
      ctx.fillRect(Math.floor(random() * w), Math.floor(random() * h), 2, 1);
    }
  });
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(60, 10);
  return texture;
}

export function moonTexture() {
  return paintTexture(24, 24, (ctx) => {
    ctx.fillStyle = '#fff3cf';
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 24; x++) {
        if (Math.hypot(x - 11.5, y - 11.5) < 11) ctx.fillRect(x, y, 1, 1);
      }
    }
  });
}
