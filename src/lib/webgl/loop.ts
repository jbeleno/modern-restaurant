const SLOW_FRAME_MS = 21;
const FRAMES_PER_CHECK = 45;
const MIN_SCALE = 0.55;

interface LoopOptions {
  canvas: HTMLCanvasElement;
  maxDpr: number;
  /** `dt` en segundos, ya limitado para que una pausa no dé un salto. */
  frame: (dt: number, time: number) => void;
}

/**
 * Pinta mientras el lienzo se vea y la pestaña esté delante. Si el equipo no llega a 50 fps,
 * baja la resolución interna en vez de los fotogramas.
 */
export function runLoop({ canvas, maxDpr, frame }: LoopOptions): () => void {
  let request = 0;
  let last = 0;
  let time = 0;
  let isOnScreen = false;
  let scale = 1;
  let slowness = 0;
  let count = 0;

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio, maxDpr) * scale;
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  };

  const adapt = (elapsed: number) => {
    if (elapsed > 200) return;
    slowness += elapsed;
    count += 1;
    if (count < FRAMES_PER_CHECK) return;
    if (slowness / count > SLOW_FRAME_MS && scale > MIN_SCALE) scale *= 0.85;
    slowness = 0;
    count = 0;
  };

  const tick = (now: number) => {
    request = requestAnimationFrame(tick);
    const elapsed = last ? now - last : 16;
    last = now;
    adapt(elapsed);
    resize();
    const dt = Math.min(elapsed, 50) / 1000;
    time += dt;
    frame(dt, time);
  };

  const update = () => {
    const shouldRun = isOnScreen && !document.hidden;
    if (shouldRun && !request) {
      last = 0;
      request = requestAnimationFrame(tick);
    } else if (!shouldRun && request) {
      cancelAnimationFrame(request);
      request = 0;
    }
  };

  const observer = new IntersectionObserver(([entry]) => {
    isOnScreen = entry?.isIntersecting ?? false;
    update();
  });
  observer.observe(canvas);
  document.addEventListener('visibilitychange', update);

  return () => {
    observer.disconnect();
    document.removeEventListener('visibilitychange', update);
    cancelAnimationFrame(request);
    request = 0;
  };
}
