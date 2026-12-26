import { useRef, useState } from 'react';
import { restaurant } from '../../content/restaurant';
import { bookableDates, reservationSchema, slotsOn } from '../../domain/booking';
import type { Reservation } from '../../domain/booking';
import { addDays, formatDate, formatTime } from '../../domain/clock';
import type { Clock, LocalDate, LocalTime } from '../../domain/clock';
import { withPeople } from '../../domain/order';
import { useStore } from '../../lib/persistentStore';
import { Button } from '../../ui/Button';
import { ChipGroup } from '../../ui/ChipGroup';
import { orderStore } from '../site/stores';
import styles from './BookingForm.module.css';

const { hours, booking } = restaurant;

const PARTY_ROWS = [
  {
    options: Array.from({ length: booking.maxParty }, (_, i) => ({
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

const slotRows = (slots: readonly LocalTime[]) =>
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

function dateOption(date: LocalDate, today: LocalDate) {
  const label =
    date === today
      ? 'Hoy'
      : date === addDays(today, 1)
        ? 'Mañana'
        : formatDate(date, { weekday: 'long' }).replace(/^./, letter => letter.toUpperCase());
  return { value: date, label, detail: formatDate(date, { day: 'numeric', month: 'short' }) };
}

interface BookingFormProps {
  clock: Clock;
  /** La reserva que se está cambiando, o `null` si es nueva. */
  reservation: Reservation | null;
  onSave: (reservation: Reservation) => void;
}

export function BookingForm({ clock, reservation, onSave }: BookingFormProps) {
  const order = useStore(orderStore);
  const party = Math.min(order.people, booking.maxParty);
  const dates = bookableDates(hours, booking, clock);
  const [chosenDate, setDate] = useState(reservation?.date);
  const [chosenTime, setTime] = useState(reservation?.time);
  const [name, setName] = useState(reservation?.name ?? '');
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  // La página puede llevar horas abierta: lo elegido deja de valer si ya no se ofrece.
  const date = chosenDate && dates.includes(chosenDate) ? chosenDate : dates[0];
  const slots = date ? slotsOn(date, hours, booking, clock) : [];
  const time = chosenTime && slots.includes(chosenTime) ? chosenTime : null;

  const isNameValid = reservationSchema.shape.name.safeParse(name).success;
  const timeError = wasSubmitted && time === null ? 'Elige una hora.' : undefined;
  const nameError =
    wasSubmitted && !isNameValid ? 'Escribe un nombre de al menos 2 letras.' : undefined;

  const submit = () => {
    setWasSubmitted(true);
    const result = reservationSchema.safeParse({
      id: reservation?.id ?? crypto.randomUUID(),
      createdAt: reservation?.createdAt ?? new Date().toISOString(),
      party,
      date,
      time,
      name,
    });
    if (result.success) onSave(result.data);
    else {
      requestAnimationFrame(() => {
        form.current
          ?.querySelector<HTMLElement>('[aria-invalid] input, input[aria-invalid]')
          ?.focus();
      });
    }
  };

  return (
    <form
      ref={form}
      className={styles.form}
      noValidate
      onSubmit={event => {
        event.preventDefault();
        submit();
      }}
    >
      <ChipGroup
        legend="¿Cuántos son?"
        rows={PARTY_ROWS}
        value={party}
        onChange={people => {
          orderStore.set(withPeople(order, people));
        }}
        layout="strip"
      />
      <ChipGroup
        legend="¿Qué día?"
        rows={[{ options: dates.map(option => dateOption(option, clock.date)) }]}
        value={date ?? null}
        onChange={setDate}
        layout="strip"
      />
      <ChipGroup
        legend="¿A qué hora?"
        rows={slotRows(slots)}
        value={time}
        onChange={setTime}
        layout="grid"
        error={timeError}
      />
      <div className={styles.field}>
        <label htmlFor="booking-name">¿A nombre de quién?</label>
        <input
          id="booking-name"
          type="text"
          autoComplete="name"
          autoCapitalize="words"
          enterKeyHint="done"
          maxLength={60}
          value={name}
          aria-invalid={nameError ? true : undefined}
          aria-describedby={nameError ? 'booking-name-error' : undefined}
          onChange={event => {
            setName(event.target.value);
          }}
        />
        {nameError && (
          <p id="booking-name-error" className={styles.error} role="alert">
            {nameError}
          </p>
        )}
      </div>
      <Button type="submit" className={styles.submit}>
        {reservation ? 'Guardar cambios' : 'Guardar mesa'}
      </Button>
    </form>
  );
}
