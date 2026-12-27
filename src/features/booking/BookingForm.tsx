import { useId, useRef, useState } from 'react';
import { reservationSchema } from '../../domain/booking';
import type { Reservation } from '../../domain/booking';
import { formatTime } from '../../domain/clock';
import type { Clock } from '../../domain/clock';
import { Button } from '../../ui/Button';
import { ChipGroup } from '../../ui/ChipGroup';
import styles from './BookingForm.module.css';
import { PatioWindow } from './PatioWindow';
import { setName, setParty, setVisit, useBookingDraft } from './draft';
import { PARTY_ROWS, capitalized, dateOption, missingText, slotRows, whichDay } from './options';

interface BookingFormProps {
  clock: Clock;
  /** La reserva que se está cambiando, o `null` si es nueva. */
  reservation: Reservation | null;
  onSave: (reservation: Reservation) => void;
  /** Deja la reserva que se estaba cambiando como estaba. */
  onKeep: () => void;
}

export function BookingForm({ clock, reservation, onSave, onKeep }: BookingFormProps) {
  const { party, dates, date, slots, time, lostTime, name } = useBookingDraft(clock);
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const id = useId();

  if (!date) {
    return <p>Por ahora no hay días con mesa libre. Vuelva mañana, que la cara no se mueve.</p>;
  }

  const isNameValid = reservationSchema.shape.name.safeParse(name).success;
  const day = whichDay(date, clock.date);
  const missingTime = lostTime
    ? `${capitalized(day)} no hay mesa a las ${formatTime(lostTime)} Elija otra hora.`
    : 'Elija una hora.';
  const timeError = time === null && (wasSubmitted || lostTime) ? missingTime : undefined;
  const nameError =
    wasSubmitted && !isNameValid ? 'Escriba un nombre de al menos 2 letras.' : undefined;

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
        legend="¿Qué día?"
        rows={[{ options: dates.map(option => dateOption(option, clock.date)) }]}
        value={date}
        onChange={next => {
          setVisit(next, time ?? lostTime);
        }}
        layout="strip"
        stripName="Días"
      />
      <ChipGroup
        legend="¿A qué hora?"
        rows={slotRows(slots)}
        value={time}
        onChange={next => {
          setVisit(date, next);
        }}
        layout="grid"
        error={timeError}
      >
        <PatioWindow isBooked={false} />
      </ChipGroup>
      <ChipGroup
        legend="¿Cuántos son?"
        rows={PARTY_ROWS}
        value={party}
        onChange={setParty}
        layout="fives"
      />
      <div className={styles.field}>
        <label htmlFor={`${id}-name`}>¿A nombre de quién?</label>
        <input
          id={`${id}-name`}
          type="text"
          autoComplete="name"
          autoCapitalize="words"
          enterKeyHint="done"
          maxLength={60}
          value={name}
          aria-invalid={nameError ? true : undefined}
          aria-describedby={nameError ? `${id}-name-error` : undefined}
          onChange={event => {
            setName(event.target.value);
          }}
        />
        {nameError && (
          <p id={`${id}-name-error`} className={styles.error} role="alert">
            {nameError}
          </p>
        )}
      </div>
      <div className={styles.finish}>
        <p className={styles.summary}>
          Mesa para {party}, {day}
          {time && ` a las ${formatTime(time)}`}
          <small>
            {missingText(time !== null, isNameValid) ||
              'Demostración: el restaurante no la recibe.'}
          </small>
        </p>
        <div className={styles.actions}>
          <Button type="submit">{reservation ? 'Guardar cambios' : 'Guardar mesa'}</Button>
          {reservation && (
            <Button look="line" onClick={onKeep}>
              Dejarla igual
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
