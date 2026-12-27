import { useRef } from 'react';
import { caldero } from '../../content/house';
import { WIDE } from '../../lib/media';
import { useSteam } from '../../ui/steam/useSteam';
import { ReserveLink } from '../booking/ReserveLink';
import styles from './Caldero.module.css';
import rice from './images/arroz.avif';
import riceFallback from './images/arroz.webp';
import pots from './images/calderos.avif';

/** Lo segundo que se ve al bajar: el caldero, recién puesto en la mesa. */
export function Caldero({ onReserve }: { onReserve: () => void }) {
  const steam = useRef<HTMLCanvasElement>(null);
  useSteam(steam, 0.6);
  return (
    <section className={styles.caldero} aria-labelledby="caldero">
      <picture>
        <source type="image/avif" media={WIDE} srcSet={pots} width={2880} height={1289} />
        <source type="image/avif" srcSet={rice} />
        <img
          className={styles.photo}
          src={riceFallback}
          width={1180}
          height={1905}
          loading="lazy"
          alt={caldero.alt}
        />
      </picture>
      <canvas ref={steam} className={styles.steam} aria-hidden="true" />
      <div className={styles.words}>
        <h2 id="caldero">{caldero.title}</h2>
        <p>{caldero.text}</p>
        <ReserveLink className={styles.reserve} onReserve={onReserve} data-cta />
      </div>
    </section>
  );
}
