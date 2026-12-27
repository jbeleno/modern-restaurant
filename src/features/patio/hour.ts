import type { CSSProperties } from 'react';
import { lightAt } from '../../domain/light';
import { createMemoryStore } from '../../lib/store';

/** La hora que la persona dejó puesta en el patio, en minutos. La reserva la propone. */
export const pickedHour = createMemoryStore<number | null>(null);

/** Cuánto prende el neón a esa hora, para los estilos que leen `--evening`. */
export const eveningStyle = (minutes: number) =>
  ({ '--evening': (1 - lightAt(minutes).sun).toFixed(3) }) as CSSProperties;
