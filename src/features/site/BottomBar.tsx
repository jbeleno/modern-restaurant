import { menu } from '../../content/menu';
import { formatCop } from '../../domain/money';
import { billFor } from '../../domain/order';
import { useStore } from '../../lib/store';
import { useSomeInView } from '../../lib/useSomeInView';
import { ReserveLink } from '../booking/ReserveLink';
import styles from './BottomBar.module.css';
import { orderStore } from './stores';

/** El formulario cuenta como visible desde que asoma por encima de la barra. */
const ABOVE_BAR = '0px 0px -20% 0px';

interface BottomBarProps {
  onOpenOrder: () => void;
  onReserve: () => void;
}

/** Barra al alcance del pulgar, solo en el móvil. Se aparta si ya hay otro botón de reservar a la vista. */
export function BottomBar({ onOpenOrder, onReserve }: BottomBarProps) {
  const { count, total } = billFor(useStore(orderStore), menu);
  const hasButton = useSomeInView('[data-cta]') !== false;
  // Con un plato a la vista ya está puesta: si saliera al añadirlo, taparía lo que se acaba de tocar.
  const hasDishes = useSomeInView('[data-dish]') === true;
  const isBooking = useSomeInView('#reservar', ABOVE_BAR) !== false;
  return (
    <div className={styles.bar} inert={isBooking || (hasButton && !hasDishes)}>
      {count > 0 && (
        <button type="button" className={styles.order} onClick={onOpenOrder}>
          <span className={styles.name}>La cuenta ({count})</span>
          <span>{formatCop(total)}</span>
        </button>
      )}
      <ReserveLink className={styles.book} onReserve={onReserve} />
    </div>
  );
}
