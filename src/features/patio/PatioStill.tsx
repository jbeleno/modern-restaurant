import { useState } from 'react';
import { lightAt } from '../../domain/light';
import { WIDE } from '../../lib/media';
import styles from './PatioStill.module.css';
import day from './images/poster-dia.avif';
import nightWide from './images/poster-noche-ancha.avif';
import night from './images/poster-noche.avif';
import nightFallback from './images/poster-noche.webp';
import duskWide from './images/poster-ocaso-ancha.avif';
import dusk from './images/poster-ocaso.avif';

interface LayerProps {
  src: string;
  wide: string;
  opacity: number;
}

/** Una luz del día encima de la noche. No se descarga hasta que hace falta. */
function Layer({ src, wide, opacity }: LayerProps) {
  const [isNeeded, setIsNeeded] = useState(opacity > 0);
  if (!isNeeded && opacity > 0) setIsNeeded(true);
  return isNeeded ? (
    <picture>
      <source media={WIDE} srcSet={wide} />
      <img className={styles.layer} style={{ opacity }} src={src} loading="lazy" alt="" />
    </picture>
  ) : null;
}

/** El patio a una hora, con fotos: la de noche y, encima, las que toquen. */
export function PatioStill({ minutes }: { minutes: number }) {
  const { sun, gold } = lightAt(minutes);
  return (
    <>
      <picture>
        <source type="image/avif" media={WIDE} srcSet={nightWide} />
        <source type="image/avif" srcSet={night} />
        <img className={styles.layer} src={nightFallback} loading="lazy" alt="" />
      </picture>
      <Layer src={day} wide={day} opacity={sun} />
      <Layer src={dusk} wide={duskWide} opacity={sun * gold} />
    </>
  );
}
