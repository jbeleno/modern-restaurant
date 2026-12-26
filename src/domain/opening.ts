import { addDays, toMinutes, weekdayOf } from './clock';
import type { Clock, LocalDate, LocalTime, Weekday } from './clock';

export interface Shift {
  opens: LocalTime;
  closes: LocalTime;
}

/** Un turno por día; `null` si ese día no se abre. */
export type WeeklyHours = Readonly<Record<Weekday, Shift | null>>;

export type OpeningStatus =
  | { isOpen: true; closesAt: LocalTime }
  | { isOpen: false; opensAt: LocalTime; opensOn: LocalDate; daysAhead: number };

export const shiftOn = (hours: WeeklyHours, date: LocalDate): Shift | null =>
  hours[weekdayOf(date)];

/** Estado ahora mismo, o `null` si el horario no abre ningún día. */
export function openingStatus(hours: WeeklyHours, clock: Clock): OpeningStatus | null {
  const today = shiftOn(hours, clock.date);
  if (today && clock.minutes >= toMinutes(today.opens) && clock.minutes < toMinutes(today.closes)) {
    return { isOpen: true, closesAt: today.closes };
  }

  for (let daysAhead = 0; daysAhead <= 7; daysAhead += 1) {
    const opensOn = addDays(clock.date, daysAhead);
    const shift = shiftOn(hours, opensOn);
    if (shift && (daysAhead > 0 || clock.minutes < toMinutes(shift.opens))) {
      return { isOpen: false, opensAt: shift.opens, opensOn, daysAhead };
    }
  }
  return null;
}
