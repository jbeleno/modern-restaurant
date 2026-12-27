import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { onceLoaded } from '../../lib/onceLoaded';
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion';
import type { PatioScene } from './scene';

export interface PatioRefs {
  stage: RefObject<HTMLElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
  photo: RefObject<HTMLDivElement | null>;
  neon: RefObject<HTMLElement | null>;
}

/** `photo`: no habrá escena, así que la hora se cuenta con dos fotos. */
export type PatioStatus = 'loading' | 'alive' | 'photo';

/**
 * La escena espera a que cargue la portada, para no quitarle red a la foto. Sin GPU o con movimiento
 * reducido, se queda la foto.
 */
export function usePatio({ stage, canvas, photo, neon }: PatioRefs, minutes: number): PatioStatus {
  const isStill = usePrefersReducedMotion();
  const scene = useRef<PatioScene | null>(null);
  const start = useRef(minutes);
  const [scenery, setScenery] = useState<'loading' | 'alive' | 'failed'>('loading');

  useEffect(() => {
    start.current = minutes;
    scene.current?.setMinutes(minutes);
  }, [minutes]);

  useEffect(() => {
    const [stageNode, canvasNode, photoNode, neonNode] = [
      stage.current,
      canvas.current,
      photo.current,
      neon.current,
    ] as const;
    if (isStill || !stageNode || !canvasNode || !photoNode || !neonNode) return;
    const nodes = { stage: stageNode, canvas: canvasNode, photo: photoNode, neon: neonNode };
    const gone = new AbortController();
    const isGone = () => gone.signal.aborted;

    const load = async () => {
      const [{ createPatioScene }, { patioTextures }] = await Promise.all([
        import('./scene'),
        import('./textures'),
      ]);
      if (isGone()) return;
      const created = await createPatioScene(nodes, patioTextures(), () => {
        setScenery('alive');
      });
      if (isGone()) created?.destroy();
      else if (!created) setScenery('failed');
      else {
        scene.current = created;
        created.setMinutes(start.current);
      }
    };
    let idle = 0;
    onceLoaded(() => {
      idle = window.setTimeout(() => {
        load().catch((error: unknown) => {
          console.warn('El patio se queda en foto', error);
          setScenery('failed');
        });
      }, 60);
    }, gone.signal);

    return () => {
      gone.abort();
      window.clearTimeout(idle);
      scene.current?.destroy();
      scene.current = null;
      setScenery('loading');
    };
  }, [isStill, stage, canvas, photo, neon]);

  return isStill || scenery === 'failed' ? 'photo' : scenery;
}
