import { restaurant } from '../../content/restaurant';
import { useClock } from '../../lib/useClock';
import { UndoNotice } from '../../ui/UndoNotice';
import styles from './BookingDesk.module.css';
import { BookingForm } from './BookingForm';
import { BookingTicket } from './BookingTicket';
import { FormPlaceholder } from './FormPlaceholder';
import type { Desk } from './useDesk';

/** Formulario o comprobante, con sus avisos. Lo comparten la hoja y el final de la página. */
export function BookingDesk({ desk }: { desk: Desk }) {
  const clock = useClock(restaurant.timeZone);
  const { reservation, isBooked } = desk;
  return (
    <div className={styles.desk}>
      {desk.wasCancelled && <UndoNotice onUndo={desk.undo}>Reserva cancelada.</UndoNotice>}
      {!desk.isPersisted && (
        <p className={styles.notice} role="alert">
          Este navegador no deja guardar datos: la reserva se pierde al cerrar la página.
        </p>
      )}
      {clock === null && <FormPlaceholder />}
      {clock && isBooked && reservation && (
        <BookingTicket reservation={reservation} onEdit={desk.edit} onCancel={desk.cancel} />
      )}
      {clock && !isBooked && (
        <BookingForm
          key={reservation?.id ?? 'new'}
          clock={clock}
          reservation={reservation}
          onSave={desk.save}
          onKeep={desk.keep}
        />
      )}
      {isBooked && (
        <p className={styles.demo}>
          Esta página es una demostración: la reserva se queda en este navegador y el restaurante no
          la recibe.
        </p>
      )}
    </div>
  );
}
