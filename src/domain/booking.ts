import { z } from 'zod/mini';
import { addDays, fromMinutes, instantOf, toMinutes } from './clock';
import type { Clock, LocalDate, LocalTime } from './clock';
import { shiftOn } from './opening';
import type { WeeklyHours } from './opening';

export interface BookingPolicy {
  /** Días que se ofrecen contando hoy. */
  horizonDays: number;
  slotMinutes: number;
  /** Antelación mínima para reservar hoy. */
  leadMinutes: number;
  /** La última mesa se da estos minutos antes de cerrar. */
  lastSeatingMinutes: number;
  /** Lo que ocupa una mesa en el calendario de quien reserva. */
  stayMinutes: number;
  maxParty: number;
}

export const reservationSchema = z.object({
  id: z.string().check(z.minLength(1)),
  createdAt: z.iso.datetime(),
  date: z.iso.date(),
  time: z.string().check(z.regex(/^([01]\d|2[0-3]):[0-5]\d$/)),
  party: z.int().check(z.positive()),
  name: z.string().check(z.trim(), z.minLength(2), z.maxLength(60)),
});

export type Reservation = z.infer<typeof reservationSchema>;

export function slotsOn(
  date: LocalDate,
  hours: WeeklyHours,
  policy: BookingPolicy,
  clock: Clock
): LocalTime[] {
  const shift = shiftOn(hours, date);
  if (!shift || date < clock.date) return [];

  const earliest = date === clock.date ? clock.minutes + policy.leadMinutes : 0;
  const last = toMinutes(shift.closes) - policy.lastSeatingMinutes;
  const slots: LocalTime[] = [];
  for (let slot = toMinutes(shift.opens); slot <= last; slot += policy.slotMinutes) {
    if (slot >= earliest) slots.push(fromMinutes(slot));
  }
  return slots;
}

/** Días con al menos una hora libre, empezando por hoy. */
export const bookableDates = (
  hours: WeeklyHours,
  policy: BookingPolicy,
  clock: Clock
): LocalDate[] =>
  Array.from({ length: policy.horizonDays }, (_, day) => addDays(clock.date, day)).filter(
    date => slotsOn(date, hours, policy, clock).length > 0
  );

/** La hora ofrecida más cercana a `minutes`, si no se aleja más de un turno. */
export function nearestSlot(
  slots: readonly LocalTime[],
  minutes: number,
  { slotMinutes }: BookingPolicy
): LocalTime | null {
  const distance = (slot: LocalTime) => Math.abs(toMinutes(slot) - minutes);
  const [nearest] = slots.toSorted((a, b) => distance(a) - distance(b));
  return nearest !== undefined && distance(nearest) <= slotMinutes ? nearest : null;
}

/** Una reserva deja de contar cuando la mesa ya se habría levantado. */
export const isOver = (
  { date, time }: Pick<Reservation, 'date' | 'time'>,
  policy: BookingPolicy,
  clock: Clock
): boolean =>
  date < clock.date ||
  (date === clock.date && toMinutes(time) + policy.stayMinutes <= clock.minutes);

export const endOf = (
  { date, time }: Pick<Reservation, 'date' | 'time'>,
  policy: BookingPolicy,
  timeZone: string
): Date => new Date(instantOf(date, time, timeZone).getTime() + policy.stayMinutes * 60_000);
