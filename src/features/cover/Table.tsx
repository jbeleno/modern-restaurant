import { useRef } from 'react';
import { cover } from '../../content/house';
import { WIDE } from '../../lib/media';
import { useSteam } from '../../ui/steam/useSteam';
import styles from './Table.module.css';
import tall from './images/mesa-alta.avif';
import tallFallback from './images/mesa-alta.webp';
import wide from './images/mesa-ancha.avif';
import short from './images/mesa-baja.avif';

/** Un móvil con las barras del navegador, o una tableta de pie: no hay alto para el cuenco grande. */
const SHORT = '(min-aspect-ratio: 48/100)';

export function Table() {
  const steam = useRef<HTMLCanvasElement>(null);
  useSteam(steam);

  return (
    <>
      <div className={styles.dim} aria-hidden="true" />
      <div className={styles.table}>
        <picture>
          <source type="image/avif" media={WIDE} srcSet={wide} width={2600} height={1182} />
          <source type="image/avif" media={SHORT} srcSet={short} width={1400} height={1186} />
          <source type="image/avif" srcSet={tall} />
          <img src={tallFallback} width={1200} height={1154} alt={cover.seat.alt} />
        </picture>
        <div className={styles.lamplight} aria-hidden="true" />
        <canvas ref={steam} className={styles.steam} aria-hidden="true" />
      </div>
      <div className={styles.seat}>
        <h2>{cover.seat.title}</h2>
        <p>{cover.seat.text}</p>
      </div>
    </>
  );
}
