import { restaurant } from '../../content/restaurant';
import { toMinutes } from '../../domain/clock';
import type { Clock } from '../../domain/clock';
import { EVENING } from '../../domain/light';
import { useStore } from '../../lib/store';
import { useClock } from '../../lib/useClock';
import { pickedHour } from '../patio/hour';
import { useBookingDraft } from './draft';
import { useActiveReservation } from './useActiveReservation';

const NOWHERE: Clock = { date: '1970-01-01', minutes: 0 };

export interface TableHour {
  minutes: number;
  /** Nadie la ha elegido: es la de enseñar el patio. */
  isDefault: boolean;
}

/** A qué hora se sentará: la de la reserva, la que se está eligiendo o la que dejó puesta en el patio. */
export function useTableHour(isBooked: boolean): TableHour {
  const clock = useClock(restaurant.timeZone);
  const reservation = useActiveReservation();
  const { time } = useBookingDraft(clock ?? NOWHERE);
  const hour = useStore(pickedHour);
  if (isBooked && reservation) return { minutes: toMinutes(reservation.time), isDefault: false };
  if (clock && time) return { minutes: toMinutes(time), isDefault: false };
  return { minutes: hour ?? EVENING, isDefault: clock !== null || hour === null };
}
