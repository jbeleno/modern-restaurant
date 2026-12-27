import type { ReactNode } from 'react';
import { NeonText } from '../../ui/NeonText';
import { EmptyTable } from '../patio/EmptyTable';
import styles from './BareStage.module.css';

interface BareStageProps {
  joke: string;
  sign: string;
  /** El título del capítulo. */
  children: ReactNode;
}

/** La mesa que queda cuando ya no hay plato: el neón la alumbra y se refleja en la madera. */
export function BareStage({ joke, sign, children }: BareStageProps) {
  return (
    <div className={styles.stage}>
      <div className={styles.words}>
        {children}
        <p className={styles.joke}>{joke}</p>
      </div>
      <EmptyTable className={styles.table} isAlwaysWide />
      <NeonText as="p" className={styles.sign}>
        {sign}
      </NeonText>
      <NeonText as="p" className={styles.reflection} aria-hidden="true">
        {sign}
      </NeonText>
    </div>
  );
}
