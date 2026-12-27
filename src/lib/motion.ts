import { clamp } from '../domain/math';

/** Se acerca a `target` igual de rápido a 60 que a 120 fps. */
export const approach = (value: number, target: number, rate: number, dt: number) =>
  target + (value - target) * Math.exp(-rate * dt);

export interface Tilt {
  x: number;
  y: number;
  stop: () => void;
}

const DEGREES = 22;

/** Hacia dónde mira la persona, de -1 a 1: el ratón o, en el móvil, la inclinación. */
export function trackTilt(target: HTMLElement): Tilt {
  const tilt: Tilt = { x: 0, y: 0, stop: () => undefined };
  let rest: { beta: number; gamma: number } | null = null;

  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    const box = target.getBoundingClientRect();
    tilt.x = clamp(((event.clientX - box.left) / box.width) * 2 - 1, -1, 1);
    tilt.y = clamp(((event.clientY - box.top) / box.height) * 2 - 1, -1, 1);
  };
  const onOrientation = ({ beta, gamma }: DeviceOrientationEvent) => {
    if (beta === null || gamma === null) return;
    rest ??= { beta, gamma };
    tilt.x = clamp((gamma - rest.gamma) / DEGREES, -1, 1);
    tilt.y = clamp((beta - rest.beta) / DEGREES, -1, 1);
  };

  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('deviceorientation', onOrientation);
  tilt.stop = () => {
    window.removeEventListener('pointermove', onPointer);
    window.removeEventListener('deviceorientation', onOrientation);
  };
  return tilt;
}
