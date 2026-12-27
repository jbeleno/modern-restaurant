import type { ReactNode, Ref } from 'react';
import styles from './PatioFrame.module.css';

interface PatioFrameProps {
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

/** Encuadre de la foto entera del patio dentro de su escena, que tiene que ser un contenedor con tamaño. */
export function PatioFrame({ ref, children }: PatioFrameProps) {
  return (
    <div ref={ref} className={styles.frame}>
      {children}
    </div>
  );
}
