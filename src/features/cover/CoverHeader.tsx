import { restaurant } from '../../content/restaurant';
import { whenToCome } from '../../domain/visit';
import { useClock } from '../../lib/useClock';
import { Logo } from '../../ui/Logo';
import styles from './CoverHeader.module.css';

export function CoverHeader() {
  const clock = useClock(restaurant.timeZone);
  return (
    <div className={styles.header}>
      <a href="#inicio" className={styles.home} aria-label="Burdo, cocina irreverente">
        <Logo className={styles.logo} />
        <span className={styles.tagline} aria-hidden="true">
          {restaurant.tagline}
        </span>
      </a>
      <div className={styles.when}>
        <p className={styles.city}>
          {restaurant.city}, {restaurant.region}
        </p>
        <p>{(clock && whenToCome(restaurant.hours, clock)) ?? '\u00a0'}</p>
      </div>
    </div>
  );
}
