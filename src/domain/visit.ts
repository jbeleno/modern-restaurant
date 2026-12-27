import { formatDate, formatTime, toMinutes } from './clock';
import type { Clock } from './clock';
import { openingStatus, shiftOn } from './opening';
import type { WeeklyHours } from './opening';

const DEFAULT_DAY = { opens: '11:00', closes: '21:00' };

/** Cuándo se puede ir. Nunca dice «cerrado»: dice cuándo abre. `null` si no abre ningún día. */
export function whenToCome(hours: WeeklyHours, clock: Clock): string | null {
  const status = openingStatus(hours, clock);
  if (!status) return null;
  if (status.isOpen) return `Abierto hasta las ${formatTime(status.closesAt)}`;
  const time = formatTime(status.opensAt);
  if (status.daysAhead === 0) return `Hoy abrimos a las ${time}`;
  if (status.daysAhead === 1) return `Mañana abrimos a las ${time}`;
  return `Abrimos el ${formatDate(status.opensOn, { weekday: 'long' })} a las ${time}`;
}

/** Apertura y cierre del día, en minutos. Sin reloj, o si hoy no se abre, los de un día normal. */
export function dayRange(hours: WeeklyHours, clock: Clock | null): { from: number; to: number } {
  const { opens, closes } = (clock && shiftOn(hours, clock.date)) ?? DEFAULT_DAY;
  return { from: toMinutes(opens), to: toMinutes(closes) };
}
