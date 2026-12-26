import { menu } from '../../content/menu';
import { billFor } from '../../domain/order';
import { useStore } from '../../lib/persistentStore';
import { Button, LinkButton } from '../../ui/Button';
import { Logo } from '../../ui/Logo';
import { useActiveReservation } from '../booking/useActiveReservation';
import styles from './Header.module.css';
import { orderStore } from './stores';

export function Header({ onOpenOrder }: { onOpenOrder: () => void }) {
  const { count } = billFor(useStore(orderStore), menu);
  const reservation = useActiveReservation();
  return (
    <header className={styles.header}>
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
            Mi mesa ({count})
          </Button>
        )}
        <LinkButton href="#reservar">{reservation ? 'Mi reserva' : 'Reservar mesa'}</LinkButton>
      </div>
    </header>
  );
}
