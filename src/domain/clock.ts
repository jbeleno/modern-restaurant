/** Fecha local del restaurante, `AAAA-MM-DD`. */
export type LocalDate = string;
/** Hora local del restaurante, `HH:MM` en 24 horas. */
export type LocalTime = string;
/** 0 es domingo, como en `Date`. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface Clock {
  date: LocalDate;
  minutes: number;
}

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;

export const toMinutes = (time: LocalTime): number => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

export const fromMinutes = (total: number): LocalTime =>
  `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;

const utc = (date: LocalDate): Date => new Date(`${date}T00:00:00Z`);

export const addDays = (date: LocalDate, days: number): LocalDate =>
  new Date(utc(date).getTime() + days * DAY_MS).toISOString().slice(0, 10);

export const weekdayOf = (date: LocalDate): Weekday => utc(date).getUTCDay() as Weekday;

/** Qué fecha y hora marca el reloj de `timeZone` en ese instante. */
export function clockIn(timeZone: string, instant: Date): Clock {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(instant);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find(part => part.type === type)?.value ?? '';
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    minutes: toMinutes(`${get('hour')}:${get('minute')}`),
  };
}

/** Instante real en el que el reloj de `timeZone` marca esa fecha y hora. */
export function instantOf(date: LocalDate, time: LocalTime, timeZone: string): Date {
  const asUtc = utc(date).getTime() + toMinutes(time) * MINUTE_MS;
  const shown = clockIn(timeZone, new Date(asUtc));
  const shownUtc = utc(shown.date).getTime() + shown.minutes * MINUTE_MS;
  return new Date(asUtc + (asUtc - shownUtc));
}

/** «sábado, 2 de enero», «sáb», «2»…, según `options`. */
export const formatDate = (date: LocalDate, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat('es-CO', { ...options, timeZone: 'UTC' }).format(utc(date));

/** `13:30` → `1:30 p. m.` */
export function formatTime(time: LocalTime): string {
  const total = toMinutes(time);
  const hours = Math.floor(total / 60);
  const suffix = hours % 24 < 12 ? 'a.\u00a0m.' : 'p.\u00a0m.';
  return `${hours % 12 || 12}:${String(total % 60).padStart(2, '0')}\u00a0${suffix}`;
}
