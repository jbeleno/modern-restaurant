import { useMemo, useSyncExternalStore } from 'react';
import { clockIn } from '../domain/clock';
import type { Clock } from '../domain/clock';

const MINUTE_MS = 60_000;

function subscribe(onTick: () => void): () => void {
  const timer = setInterval(onTick, 10_000);
  document.addEventListener('visibilitychange', onTick);
  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', onTick);
  };
}

const currentMinute = () => Math.floor(Date.now() / MINUTE_MS);

/** Reloj del restaurante, al minuto. Es `null` en el HTML prerenderizado, que no sabe cuándo se va a leer. */
export function useClock(timeZone: string): Clock | null {
  const minute = useSyncExternalStore(subscribe, currentMinute, () => null);
  return useMemo(
    () => (minute === null ? null : clockIn(timeZone, new Date(minute * MINUTE_MS))),
    [minute, timeZone]
  );
}
