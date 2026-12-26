import { menu } from '../../content/menu';
import { restaurant } from '../../content/restaurant';
import { endOf } from '../../domain/booking';
import type { Reservation } from '../../domain/booking';
import { formatDate, formatTime, instantOf } from '../../domain/clock';
import { toIcs } from '../../domain/ics';
import { formatCop } from '../../domain/money';
import { billFor } from '../../domain/order';
import { downloadFile } from '../../lib/downloadFile';
import { useStore } from '../../lib/persistentStore';
import { Button } from '../../ui/Button';
import { orderStore } from '../site/stores';
import styles from './BookingTicket.module.css';

const people = (count: number) => (count === 1 ? '1 persona' : `${count} personas`);

function calendarFile(reservation: Reservation): string {
  return toIcs({
    uid: `${reservation.id}@burdo`,
    createdAt: new Date(reservation.createdAt),
    start: instantOf(reservation.date, reservation.time, restaurant.timeZone),
    end: endOf(reservation, restaurant.booking, restaurant.timeZone),
    title: `Mesa para ${reservation.party} en ${restaurant.name}`,
    description: 'Reserva guardada en la web de demostración. El restaurante no la ha recibido.',
    location: `${restaurant.name}, ${restaurant.city}, ${restaurant.region}`,
  });
}

interface BookingTicketProps {
  reservation: Reservation;
  onEdit: () => void;
  onCancel: () => void;
}

export function BookingTicket({ reservation, onEdit, onCancel }: BookingTicketProps) {
  const bill = billFor(useStore(orderStore), menu);
  return (
    <div className={styles.ticket}>
      <p className={styles.day}>
        {formatDate(reservation.date, { weekday: 'long', day: 'numeric', month: 'long' })}
      </p>
      <p className={styles.time}>{formatTime(reservation.time)}</p>
      <p>
        {people(reservation.party)}, a nombre de {reservation.name}
      </p>
      {bill.count > 0 && (
        <p>
          Con {bill.count === 1 ? '1 plato apuntado' : `${bill.count} platos apuntados`}:{' '}
          {formatCop(bill.subtotal)}
        </p>
      )}
      <div className={styles.actions}>
        <Button
          onClick={() => {
            downloadFile('mesa-burdo.ics', 'text/calendar', calendarFile(reservation));
          }}
        >
          Añadir al calendario
        </Button>
        <Button look="line" onClick={onEdit}>
          Cambiar
        </Button>
        <Button look="line" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </div>
  );
}
