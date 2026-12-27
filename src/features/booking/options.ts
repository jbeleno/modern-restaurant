import { restaurant } from '../../content/restaurant';
import { addDays, formatDate, formatTime } from '../../domain/clock';
import type { LocalDate, LocalTime } from '../../domain/clock';

export const PARTY_ROWS = [
  {
    options: Array.from({ length: restaurant.booking.maxParty }, (_, i) => ({
      value: i + 1,
      label: String(i + 1),
    })),
  },
];

const MEALS = [
  { title: 'Almuerzo', from: '00:00', to: '15:00' },
  { title: 'Tarde', from: '15:00', to: '18:00' },
  { title: 'Cena', from: '18:00', to: '24:00' },
];

export const slotRows = (slots: readonly LocalTime[]) =>
  MEALS.map(({ title, from, to }) => ({
    title,
    options: slots
      .filter(slot => slot >= from && slot < to)
      .map(slot => ({
        value: slot,
        label: formatTime(slot).replace(/\u00a0.*/, ''),
        spoken: formatTime(slot),
      })),
  })).filter(row => row.options.length > 0);

/** «hoy», «mañana» o «jueves». */
export function dayName(date: LocalDate, today: LocalDate): string {
  if (date === today) return 'hoy';
  if (date === addDays(today, 1)) return 'mañana';
  return formatDate(date, { weekday: 'long' });
}

/** «hoy», «mañana» o «el jueves 31 de diciembre»: se ofrecen varias semanas. */
export function whichDay(date: LocalDate, today: LocalDate): string {
  const name = dayName(date, today);
  if (date <= addDays(today, 1)) return name;
  return `el ${name} ${formatDate(date, { day: 'numeric', month: 'long' })}`;
}

export const dateOption = (date: LocalDate, today: LocalDate) => ({
  value: date,
  label: capitalized(dayName(date, today)),
  detail: formatDate(date, { day: 'numeric', month: 'short' }),
});

export const capitalized = (text: string) => text.replace(/^./, letter => letter.toUpperCase());

/** «Faltan la hora y el nombre.», o vacío si ya está todo. */
export function missingText(hasTime: boolean, hasName: boolean): string {
  if (!hasTime && !hasName) return 'Faltan la hora y el nombre.';
  if (!hasTime) return 'Falta la hora.';
  return hasName ? '' : 'Falta el nombre.';
}

export const people = (count: number) => (count === 1 ? '1 persona' : `${count} personas`);
