import { useEffect } from 'react';
import { menu } from '../../content/menu';
import { billFor } from '../../domain/order';
import { cx } from '../../lib/cx';
import { useStore } from '../../lib/store';
import { useScrollingUp } from '../../lib/useScrollingUp';
import { useSomeInView } from '../../lib/useSomeInView';
import { Button } from '../../ui/Button';
import { Logo } from '../../ui/Logo';
import { ReserveLink } from '../booking/ReserveLink';
import styles from './Header.module.css';
import { orderStore } from './stores';

/** Al saltar a la carta la portada queda pegada al borde: ya no cuenta como vista. */
const JUST_BELOW_TOP = '-1px 0px 0px';

interface HeaderProps {
  onOpenOrder: () => void;
  onReserve: () => void;
}

/** Baja cuando la portada, que trae la suya, queda atrás. En el móvil, solo al subir. */
export function Header({ onOpenOrder, onReserve }: HeaderProps) {
  const { count } = billFor(useStore(orderStore), menu);
  // Con algo en la cuenta baja antes: ahí está el botón para verla.
  const cover = count > 0 ? '#inicio' : '[data-cover]';
  const isPastCover = useSomeInView(cover, JUST_BELOW_TOP) === false;
  const isUp = useScrollingUp();

  // La carta coloca su índice justo debajo.
  useEffect(() => {
    const { dataset } = document.documentElement;
    if (isPastCover) dataset.header = isUp ? 'up' : 'down';
    else delete dataset.header;
  }, [isPastCover, isUp]);

  return (
    <header className={cx(styles.header, isPastCover && styles.past, isUp && styles.up)}>
      <a className={styles.home} href="#inicio" aria-label="Burdo, volver arriba">
        <Logo className={styles.logo} />
      </a>
      <nav className={styles.nav} aria-label="Principal">
        <a href="#carta">Carta</a>
        <a href="#lugar">El lugar</a>
        <a href="#horario">Horario</a>
      </nav>
      <div className={styles.actions}>
        {count > 0 && (
          <Button look="line" onClick={onOpenOrder}>
            La cuenta ({count})
          </Button>
        )}
        <ReserveLink onReserve={onReserve} />
      </div>
    </header>
  );
}
