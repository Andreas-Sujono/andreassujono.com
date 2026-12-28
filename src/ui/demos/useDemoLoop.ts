import { type RefObject, useEffect } from 'react';

export type Frame = {
  element: HTMLElement;
  width: number;
  height: number;
  time: number;
  // True with reduced motion: react to the visitor, but do not move on its own.
  still: boolean;
  pointer: { x: number; y: number; inside: boolean; down: boolean };
};

export type DemoFactory = () => (frame: Frame) => void;

// Runs a demo every frame. While nobody touches it, a slow phantom pointer keeps it moving.
export function useDemoLoop(ref: RefObject<HTMLElement | null>, create: DemoFactory) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const run = create();
    const pointer = { x: 0, y: 0, inside: false, down: false };
    let request = 0;

    const locate = (event: PointerEvent) => {
      const box = element.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      pointer.inside = true;
    };
    const press = (event: PointerEvent) => {
      locate(event);
      pointer.down = true;
    };
    const lift = () => {
      pointer.down = false;
    };
    const leave = () => {
      pointer.inside = false;
      pointer.down = false;
    };

    const tick = (now: number) => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      const time = still ? 0 : now / 1000;
      if (width > 0 && height > 0) {
        const phantom = {
          x: width * (0.5 + 0.36 * Math.cos(time * 0.9)),
          y: height * (0.5 + 0.22 * Math.sin(time * 1.7)),
          inside: !still,
          down: false,
        };
        run({ element, width, height, time, still, pointer: pointer.inside ? pointer : phantom });
      }
      request = requestAnimationFrame(tick);
    };

    element.addEventListener('pointermove', locate);
    element.addEventListener('pointerdown', press);
    element.addEventListener('pointerup', lift);
    element.addEventListener('pointerleave', leave);
    element.addEventListener('pointercancel', leave);
    request = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(request);
      element.removeEventListener('pointermove', locate);
      element.removeEventListener('pointerdown', press);
      element.removeEventListener('pointerup', lift);
      element.removeEventListener('pointerleave', leave);
      element.removeEventListener('pointercancel', leave);
    };
  }, [ref, create]);
}

// Sizes the canvas for the screen's pixel density and returns a cleared context.
export function prepareCanvas({ element, width, height }: Frame) {
  if (!(element instanceof HTMLCanvasElement)) return null;
  const ratio = Math.min(window.devicePixelRatio, 2);
  const pixelWidth = Math.round(width * ratio);
  const pixelHeight = Math.round(height * ratio);
  if (element.width !== pixelWidth || element.height !== pixelHeight) {
    element.width = pixelWidth;
    element.height = pixelHeight;
  }
  const ctx = element.getContext('2d');
  ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx?.clearRect(0, 0, width, height);
  return ctx;
}
