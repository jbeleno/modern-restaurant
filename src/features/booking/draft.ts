import { restaurant } from '../../content/restaurant';
import { bookableDates, nearestSlot, slotsOn } from '../../domain/booking';
import type { Reservation } from '../../domain/booking';
import type { Clock, LocalDate, LocalTime } from '../../domain/clock';
import { withPeople } from '../../domain/order';
import { createMemoryStore, useStore } from '../../lib/store';
import { pickedHour } from '../patio/hour';
import { orderStore } from '../site/stores';

const { hours, booking } = restaurant;

interface Draft {
  date: LocalDate | null;
  time: LocalTime | null;
  /** La hora que marcaba el patio al elegirlos. Si después la mueven, manda la nueva. */
  dial: number | null;
  name: string;
}

const EMPTY: Draft = { date: null, time: null, dial: null, name: '' };

/** Lo que se va eligiendo. Es el mismo en la hoja y en el formulario del final. */
const draftStore = createMemoryStore<Draft>(EMPTY);

export function editReservation({ date, time, name, party }: Reservation) {
  draftStore.set({ date, time, dial: pickedHour.get(), name });
  orderStore.set(withPeople(orderStore.get(), party));
}

/** El nombre se conserva para la próxima. */
export function clearDraft() {
  draftStore.set({ ...EMPTY, name: draftStore.get().name });
}

export interface BookingDraft {
  party: number;
  dates: LocalDate[];
  date: LocalDate | null;
  slots: LocalTime[];
  time: LocalTime | null;
  /** La hora elegida, o la que marca el patio, si ese día no la hay. */
  lostTime: LocalTime | null;
  name: string;
}

/** Lo elegido, comprobado contra lo que se ofrece ahora: la página puede llevar horas abierta. */
export function useBookingDraft(clock: Clock): BookingDraft {
  const draft = useStore(draftStore);
  const order = useStore(orderStore);
  const hour = useStore(pickedHour);
  const dates = bookableDates(hours, booking, clock);
  const slotsFor = (day: LocalDate) => slotsOn(day, hours, booking, clock);
  /** La hora ofrecida ese día más cercana a la que dejó puesta en el patio. */
  const suggestedOn = (day: LocalDate) =>
    hour === null ? null : nearestSlot(slotsFor(day), hour, booking);
  // Si hoy ya pasó esa hora, se abre en el primer día que la tenga.
  const proposed = dates.find(day => suggestedOn(day) !== null) ?? dates[0] ?? null;
  const chosen = draft.dial === hour ? draft : EMPTY;
  const date = chosen.date && dates.includes(chosen.date) ? chosen.date : proposed;
  const slots = date ? slotsFor(date) : [];
  const wanted = chosen.time ?? (proposed && suggestedOn(proposed));
  const time = wanted && slots.includes(wanted) ? wanted : null;
  return {
    party: Math.min(order.people, booking.maxParty),
    dates,
    date,
    slots,
    time,
    lostTime: time === null ? wanted : null,
    name: draft.name,
  };
}

export const setParty = (people: number) => {
  orderStore.set(withPeople(orderStore.get(), people));
};
/** El día y la hora van juntos: al tocar uno, el otro se queda como se estaba viendo. */
export const setVisit = (date: LocalDate, time: LocalTime | null) => {
  draftStore.set({ ...draftStore.get(), date, time, dial: pickedHour.get() });
};
export const setName = (name: string) => {
  draftStore.set({ ...draftStore.get(), name });
};
