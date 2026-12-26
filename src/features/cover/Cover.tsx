import { restaurant } from '../../content/restaurant';
import { LinkButton } from '../../ui/Button';
import { Photo } from '../../ui/Photo';
import { OpenStatus } from '../site/OpenStatus';
import styles from './Cover.module.css';

export function Cover() {
  return (
    <section id="inicio" className={styles.cover} aria-labelledby="cover-title">
      <div className={styles.poster}>
        <p className={styles.shout} aria-hidden="true">
          <span>SH</span>
          <span>HH</span>
        </p>
        <div className={styles.face}>
          <Photo
            name="cara"
            alt="Escultura de piedra del patio de Burdo: una cara con el dedo sobre los labios, pidiendo silencio"
            sizes="(min-width: 52rem) 44vh, 80vw"
            priority
          />
        </div>
      </div>
      <div className={styles.foot}>
        <div>
          <h1 id="cover-title" className={styles.title}>
            {restaurant.tagline} en {restaurant.city}
          </h1>
          <OpenStatus />
        </div>
        <LinkButton className={styles.toMenu} href="#carta" look="line">
          Ver la carta
        </LinkButton>
      </div>
    </section>
  );
}
