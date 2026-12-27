import { useEffect } from 'react';
import type { RefObject } from 'react';
import { clamp } from '../../domain/math';
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion';

const PULL = 30;
const FRICTION = 1.6;
const PUSH = 9;
const MAX_SPEED = 2.2;
const AT_REST = 0.05;

/**
 * Deja en `--sway`, en grados, cuánto se mecen los faroles al recorrer la tira.
 * Son péndulos: el empujón es la velocidad con la que se pasa, y se paran solos.
 */
export function useSway(strip: RefObject<HTMLElement | null>) {
  const isStill = usePrefersReducedMotion();
  useEffect(() => {
    const element = strip.current;
    if (!element || isStill) return;
    let request = 0;
    let last = 0;
    let left = element.scrollLeft;
    let angle = 0;
    let speed = 0;

    const tick = (now: number) => {
      const dt = clamp((now - last) / 1000, 0.001, 0.05);
      last = now;
      const travel = (element.scrollLeft - left) / element.clientWidth / dt;
      left = element.scrollLeft;
      speed += (-PULL * angle - clamp(travel, -MAX_SPEED, MAX_SPEED) * PUSH * PULL) * dt;
      speed *= Math.exp(-FRICTION * dt);
      angle += speed * dt;
      const isResting = Math.abs(angle) < AT_REST && Math.abs(speed) < AT_REST;
      element.style.setProperty('--sway', isResting ? '0deg' : `${angle.toFixed(2)}deg`);
      request = isResting ? 0 : requestAnimationFrame(tick);
    };
    const onScroll = () => {
      if (request) return;
      last = performance.now() - 16;
      request = requestAnimationFrame(tick);
    };
    element.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      element.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(request);
    };
  }, [strip, isStill]);
}
