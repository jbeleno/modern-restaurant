import { useEffect } from 'react';
import type { RefObject } from 'react';
import { clamp } from '../../domain/math';
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion';

const SCREENS = 0.9;

/**
 * Deja en `--down` cuánto se ha bajado de la portada: 0 al entrar, 1 una pantalla después.
 * Con movimiento reducido no hay viaje: solo el principio o el final.
 */
export function useScrollDown(stage: RefObject<HTMLElement | null>) {
  const isStill = usePrefersReducedMotion();
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    let request = 0;
    const update = () => {
      request = 0;
      const down = clamp(window.scrollY / (element.clientHeight * SCREENS));
      element.style.setProperty('--down', (isStill ? Math.round(down) : down).toFixed(4));
    };
    const onScroll = () => {
      request ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(request);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [stage, isStill]);
}
