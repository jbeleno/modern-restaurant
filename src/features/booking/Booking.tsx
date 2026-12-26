import { useEffect, useRef, useState } from 'react';
import { restaurant } from '../../content/restaurant';
import type { Reservation } from '../../domain/booking';
import { withPeople } from '../../domain/order';
import { useClock } from '../../lib/useClock';
import { orderStore, reservationStore } from '../site/stores';
import styles from './Booking.module.css';
import { BookingForm } from './BookingForm';
import { BookingTicket } from './BookingTicket';
import { useActiveReservation } from './useActiveReservation';

export function Booking() {
  const clock = useClock(restaurant.timeZone);
  const reservation = useActiveReservation();
  const [isEditing, setIsEditing] = useState(false);
  const [cancelled, setCancelled] = useState<Reservation | null>(null);
  const [isPersisted, setIsPersisted] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const [moves, setMoves] = useState(0);

  // Al cambiar de formulario a comprobante el control pulsado desaparece: el foco pasa al título.
  useEffect(() => {
    if (moves === 0) return;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: 'start' });
  }, [moves]);

  const showTicket = reservation !== null && !isEditing;

  const save = (next: Reservation | null) => {
    setIsPersisted(reservationStore.set(next));
    setIsEditing(false);
    setMoves(count => count + 1);
  };

  return (
    <section id="reservar" className={styles.booking} aria-labelledby="booking-title">
      <h2 id="booking-title" ref={heading} tabIndex={-1} className={styles.title}>
        {showTicket ? 'Mesa guardada' : 'Guarda tu mesa'}
      </h2>
      <div className={styles.content}>
        {cancelled && !reservation && (
          <p className={styles.notice} role="status">
            Reserva cancelada.{' '}
            <button
              type="button"
              className={styles.undo}
              onClick={() => {
                save(cancelled);
                setCancelled(null);
              }}
            >
              Deshacer
            </button>
          </p>
        )}
        {!isPersisted && (
          <p className={styles.notice} role="alert">
            Este navegador no deja guardar datos: la reserva se pierde al cerrar la página.
          </p>
        )}
        {clock === null ? (
          <p className={styles.notice}>Para elegir día y hora hace falta JavaScript.</p>
        ) : showTicket ? (
          <BookingTicket
            reservation={reservation}
            onEdit={() => {
              orderStore.set(withPeople(orderStore.get(), reservation.party));
              setIsEditing(true);
              setMoves(count => count + 1);
            }}
            onCancel={() => {
              setCancelled(reservation);
              save(null);
            }}
          />
        ) : (
          <BookingForm
            key={reservation?.id ?? 'new'}
            clock={clock}
            reservation={reservation}
            onSave={next => {
              setCancelled(null);
              save(next);
            }}
          />
        )}
        <p className={styles.demo}>
          Esta página es una demostración: la reserva se queda en este navegador y el restaurante no
          la recibe.
        </p>
      </div>
    </section>
  );
}
