let pending = new Map<number, FrameRequestCallback>();
let lastId = 0;
let now = 0;

/** Fotogramas a mano, para que las animaciones no dependan del reloj del equipo. */
export function installFakeFrames() {
  pending = new Map();
  now = 1000;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    lastId += 1;
    pending.set(lastId, callback);
    return lastId;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => pending.delete(id));
}

export const isAnimating = () => pending.size > 0;

export function runFrames(count: number, elapsed = 16) {
  for (let i = 0; i < count; i += 1) {
    now += elapsed;
    const callbacks = [...pending.values()];
    pending.clear();
    for (const callback of callbacks) callback(now);
  }
}
