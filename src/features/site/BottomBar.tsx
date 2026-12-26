import { menu } from '../../content/menu';
import { formatCop } from '../../domain/money';
import { billFor } from '../../domain/order';
import { useStore } from '../../lib/persistentStore';
import { useVisibleSection } from '../../lib/useVisibleSection';
import { LinkButton } from '../../ui/Button';
import { useActiveReservation } from '../booking/useActiveReservation';
import styles from './BottomBar.module.css';
import { orderStore } from './stores';

const BOOKING = ['reservar'];
/** El formulario cuenta como visible desde que asoma por encima de la barra. */
const ABOVE_BAR = '0px 0px -20% 0px';

/** Barra al alcance del pulgar, solo en el móvil. Se aparta al llegar al formulario. */
export function BottomBar({ onOpenOrder }: { onOpenOrder: () => void }) {
  const { count, subtotal } = billFor(useStore(orderStore), menu);
  const isBooking = useVisibleSection(BOOKING, ABOVE_BAR) !== null;
  const reservation = useActiveReservation();
  const bookLabel = count > 0 ? 'Reservar' : 'Reservar mesa';
  return (
    <div className={styles.bar} inert={isBooking}>
      {count > 0 && (
        <button type="button" className={styles.order} onClick={onOpenOrder}>
          <span className={styles.name}>Mi mesa ({count})</span>
          <span>{formatCop(subtotal)}</span>
        </button>
      )}
      <LinkButton className={styles.book} href="#reservar">
        {reservation ? 'Mi reserva' : bookLabel}
      </LinkButton>
    </div>
  );
}
