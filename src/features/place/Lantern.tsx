import type { CSSProperties } from 'react';
import globe from '../patio/images/farol-globo.avif';
import hex from '../patio/images/farol-hex.avif';
import styles from './Lantern.module.css';

const LANTERNS = {
  globo: { src: globe, width: 608, height: 656 },
  hex: { src: hex, width: 484, height: 576 },
};

interface LanternProps {
  kind: keyof typeof LANTERNS;
  /** Cuánto cable tiene, en partes de la altura de la pared. */
  drop: number;
}

/** Un farol en primer plano. Se mece con `--sway`. */
export function Lantern({ kind, drop }: LanternProps) {
  const { src, width, height } = LANTERNS[kind];
  return (
    <div className={styles.lantern} style={{ '--drop': drop } as CSSProperties} aria-hidden="true">
      <img src={src} width={width} height={height} loading="lazy" alt="" />
    </div>
  );
}
