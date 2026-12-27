import { useEffect } from 'react';
import type { RefObject } from 'react';
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion';

const AFTER_COVER = 900;

/** Vaho sobre un plato cuando está a punto de verse. Con movimiento reducido no hay. */
export function useSteam(canvas: RefObject<HTMLCanvasElement | null>, strength = 0.5) {
  const isStill = usePrefersReducedMotion();
  useEffect(() => {
    const node = canvas.current;
    if (isStill || !node) return;
    const gone = new AbortController();
    let stop: (() => void) | null = null;
    let timer = 0;
    const start = () => {
      import('./steamCanvas')
        .then(({ startSteam }) => (gone.signal.aborted ? null : startSteam(node, strength)))
        .then(started => {
          if (gone.signal.aborted) started?.();
          else stop = started;
        })
        .catch((error: unknown) => {
          console.warn('El plato se queda sin vaho', error);
        });
    };
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        near.disconnect();
        timer = window.setTimeout(start, Math.max(0, AFTER_COVER - performance.now()));
      },
      { rootMargin: '40% 0px' }
    );
    near.observe(node);
    return () => {
      gone.abort();
      near.disconnect();
      window.clearTimeout(timer);
      stop?.();
    };
  }, [canvas, isStill, strength]);
}
