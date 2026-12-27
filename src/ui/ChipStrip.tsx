import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { cx } from '../lib/cx';
import { useEnds } from '../lib/useEnds';
import { ArrowButton } from './ArrowButton';
import styles from './ChipStrip.module.css';

interface ChipStripProps {
  className: string | undefined;
  /** Qué se recorre, para las flechas: «Días». */
  name: string;
  /** Lo elegido: al cambiar, se deja a la vista. */
  value: string | number | null;
  children: ReactNode;
}

/** Una fila de fichas que se desliza con el dedo y, con ratón, con dos flechas. */
export function ChipStrip({ className, name, value, children }: ChipStripProps) {
  const strip = useRef<HTMLDivElement>(null);
  const { isAtStart, isAtFinish } = useEnds(strip);

  useEffect(() => {
    const element = strip.current;
    const chip = element?.querySelector(':checked')?.parentElement;
    if (!element || !chip) return;
    element.scrollLeft = chip.offsetLeft - (element.clientWidth - chip.offsetWidth) / 2;
  }, [value]);

  const move = (direction: 1 | -1) => {
    strip.current?.scrollBy({ left: direction * strip.current.clientWidth * 0.8 });
  };

  return (
    <>
      <div className={styles.arrows}>
        <ArrowButton
          label={`${name} anteriores`}
          onClick={() => {
            move(-1);
          }}
          isAtEnd={isAtStart}
          isBack
        />
        <ArrowButton
          label={`${name} siguientes`}
          onClick={() => {
            move(1);
          }}
          isAtEnd={isAtFinish}
        />
      </div>
      <div ref={strip} className={cx(className, styles.strip)}>
        {children}
      </div>
    </>
  );
}
