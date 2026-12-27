import { useRef } from 'react';
import type { CSSProperties } from 'react';
import { tour } from '../../content/house';
import { useEnds } from '../../lib/useEnds';
import { ArrowButton } from '../../ui/ArrowButton';
import { Photo } from '../../ui/Photo';
import { Lantern } from './Lantern';
import styles from './Tour.module.css';
import { useSway } from './useSway';

/** Cuelgan donde una foto se monta sobre la anterior. */
const LANTERNS = [
  null,
  { kind: 'globo', drop: 0.12 },
  { kind: 'hex', drop: 0.2 },
  { kind: 'globo', drop: 0.08 },
] as const;

/** Una vuelta por el salón: las fotos se funden en una sola pared de noche y los faroles se mecen al pasar. */
export function Tour() {
  const strip = useRef<HTMLDivElement>(null);
  useSway(strip);
  const { isAtStart, isAtFinish } = useEnds(strip);
  const move = (direction: 1 | -1) => {
    strip.current?.scrollBy({ left: direction * strip.current.clientWidth * 0.7 });
  };

  return (
    <section id="lugar" className={styles.place} aria-labelledby="place-title">
      <div className={styles.head}>
        <h2 id="place-title" className={styles.title}>
          {tour.title}
        </h2>
        <p className={styles.intro}>{tour.text}</p>
        <div className={styles.arrows}>
          <ArrowButton
            label="Fotos anteriores"
            onClick={() => {
              move(-1);
            }}
            isAtEnd={isAtStart}
            isBack
          />
          <ArrowButton
            label="Fotos siguientes"
            onClick={() => {
              move(1);
            }}
            isAtEnd={isAtFinish}
          />
        </div>
      </div>
      {/* Con foco se recorre con las flechas del teclado. */}
      <div
        ref={strip}
        className={styles.strip}
        role="region"
        aria-label="Fotos del lugar"
        tabIndex={0}
      >
        <div className={styles.walk}>
          {tour.stops.map(({ photo, alt, caption, focus = '50%' }, index) => (
            <figure
              key={photo}
              className={styles.stop}
              style={{ '--focus': focus } as CSSProperties}
            >
              <Photo name={photo} alt={alt} sizes="(min-width: 52rem) 90vw, 210vw" />
              {LANTERNS[index] && <Lantern {...LANTERNS[index]} />}
              <figcaption>
                <span className={styles.count}>
                  {index + 1} de {tour.stops.length}
                </span>
                {caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
