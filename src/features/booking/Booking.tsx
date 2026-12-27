import { useLayoutEffect, useRef } from 'react';
import { DESKTOP } from '../../lib/media';
import { BookingDesk } from './BookingDesk';
import { BookingScene } from './BookingScene';
import styles from './Booking.module.css';
import { useDesk } from './useDesk';

export function Booking() {
  const desk = useDesk();
  const section = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const { moves, isBooked, isEditing } = desk;

  // Al cambiar de formulario a comprobante el control pulsado desaparece: el foco pasa al título.
  useLayoutEffect(() => {
    if (moves === 0) return;
    heading.current?.focus({ preventScroll: true });
    if (window.matchMedia(DESKTOP).matches) {
      section.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
    } else {
      heading.current?.scrollIntoView({ behavior: 'instant', block: 'center' });
    }
  }, [moves]);

  return (
    <section ref={section} id="reservar" className={styles.booking} aria-labelledby="booking-title">
      <BookingScene isBooked={isBooked} />
      <div className={styles.paper} data-booked={isBooked}>
        <h2 id="booking-title" ref={heading} tabIndex={-1} className={styles.title}>
          {isBooked ? 'Mesa guardada' : isEditing ? 'Cambie su mesa' : 'Guarde su mesa'}
        </h2>
        <BookingDesk desk={desk} />
      </div>
    </section>
  );
}
