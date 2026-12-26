import { restaurant } from '../../content/restaurant';
import { isOver } from '../../domain/booking';
import type { Reservation } from '../../domain/booking';
import { useStore } from '../../lib/persistentStore';
import { useClock } from '../../lib/useClock';
import { reservationStore } from '../site/stores';

/** La reserva guardada, si la hay y todavía no ha pasado. */
export function useActiveReservation(): Reservation | null {
  const clock = useClock(restaurant.timeZone);
  const stored = useStore(reservationStore);
  return stored && clock && !isOver(stored, restaurant.booking, clock) ? stored : null;
}
