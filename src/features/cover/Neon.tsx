import type { Ref } from 'react';
import { cover } from '../../content/house';
import { NeonText } from '../../ui/NeonText';
import styles from './Neon.module.css';

export function Neon({ ref }: { ref: Ref<HTMLHeadingElement> }) {
  const [first, second] = cover.sign;
  return (
    <NeonText as="h1" id="titulo" ref={ref} className={styles.neon}>
      <span>{first}</span> <span>{second}</span>
    </NeonText>
  );
}
