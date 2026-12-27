import { useRef } from 'react';
import type { ReactNode } from 'react';
import type { PassingPlate } from '../../content/house';
import { cx } from '../../lib/cx';
import { Photo } from '../../ui/Photo';
import { useSteam } from '../../ui/steam/useSteam';
import styles from './PlateStage.module.css';

const SIZES = '(min-width: 40rem) and (min-aspect-ratio: 1/1) 50vw, 112vw';

interface PlateStageProps {
  plate: PassingPlate;
  joke: string;
  /** El índice de la carta ya va pegado arriba y taparía el título. */
  isUnderNav?: boolean;
  /** El título: queda entre la mesa y la comida. */
  children: ReactNode;
}

/** Un plato que el mesero lleva a otra mesa, con el título de la carta por detrás. */
export function PlateStage({ plate, joke, isUnderNav = false, children }: PlateStageProps) {
  const steam = useRef<HTMLCanvasElement>(null);
  useSteam(steam, 0.35);
  return (
    <div className={cx(styles.stage, isUnderNav && styles.behindNav)}>
      <div className={styles.photo}>
        <Photo name={plate.photo} alt={plate.alt} sizes={SIZES} />
        <div className={styles.title}>{children}</div>
        <Photo name={plate.front} alt="" sizes={SIZES} className={styles.front} />
        <canvas ref={steam} className={styles.steam} aria-hidden="true" />
      </div>
      <p className={styles.joke}>{joke}</p>
    </div>
  );
}
