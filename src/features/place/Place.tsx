import { useRef } from 'react';
import { Photo } from '../../ui/Photo';
import type { PhotoName } from '../../ui/Photo';
import styles from './Place.module.css';

const VIEWS: readonly { name: PhotoName; alt: string }[] = [
  {
    name: 'patio',
    alt: 'Patio de Burdo a pleno sol, con la escultura de piedra bajo un arco de bambú',
  },
  { name: 'faroles', alt: 'Techo del salón con faroles de mimbre encendidos y enredaderas' },
  { name: 'mural', alt: 'Mural de una mujer con antifaz y tocado de plumas' },
  {
    name: 'jardin',
    alt: 'Lámparas redondas cubiertas de hojas y guirnaldas de luces en el patio, de noche',
  },
  { name: 'espejo', alt: 'Pared de espejos del salón, con el mural reflejado' },
];

export function Place() {
  const strip = useRef<HTMLDivElement>(null);
  const move = (direction: 1 | -1) => {
    strip.current?.scrollBy({ left: direction * strip.current.clientWidth * 0.7 });
  };

  return (
    <section id="lugar" className={styles.place} aria-labelledby="place-title">
      <div className={styles.head}>
        <h2 id="place-title" className={styles.title}>
          El lugar
        </h2>
        <p className={styles.intro}>
          Un patio con una cara de piedra que pide silencio, faroles de mimbre y plantas colgando
          del techo.
        </p>
        <div className={styles.arrows}>
          <button
            type="button"
            aria-label="Fotos anteriores"
            onClick={() => {
              move(-1);
            }}
          >
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d="M21 12H4m7-8-8 8 8 8" fill="none" stroke="currentColor" strokeWidth="2.5" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Fotos siguientes"
            onClick={() => {
              move(1);
            }}
          >
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path d="M3 12h17m-7-8 8 8-8 8" fill="none" stroke="currentColor" strokeWidth="2.5" />
            </svg>
          </button>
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
        {VIEWS.map(({ name, alt }) => (
          <Photo key={name} name={name} alt={alt} sizes="(min-width: 52rem) 70vw, 130vw" />
        ))}
      </div>
      <div className={styles.story}>
        <div className={styles.team}>
          <Photo
            name="equipo"
            alt="El equipo de Burdo, con delantal, delante de la escultura del patio"
            sizes="(min-width: 52rem) 45vw, 100vw"
          />
        </div>
        <div className={styles.text}>
          <h3 className={styles.subtitle}>Nuestra historia</h3>
          <p>
            Burdo nació del amor por la cocina tradicional huilense y las ganas de compartir los
            sabores de la región: recetas de siempre, ingredientes frescos y técnica de hoy.
          </p>
          <p>
            Trabajamos directamente con productores locales. Del sancocho de gallina al lechón
            asado, cada plato cuenta de dónde viene.
          </p>
        </div>
      </div>
    </section>
  );
}
