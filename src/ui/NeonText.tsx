import type { ComponentProps } from 'react';
import { cx } from '../lib/cx';
import styles from './NeonText.module.css';

type NeonTextProps = ComponentProps<'h1'> & { as: 'h1' | 'p' | 'span' };

/** Letrero de neón. */
export function NeonText({ as: Tag, className, ...props }: NeonTextProps) {
  return <Tag className={cx(styles.neon, className)} {...props} />;
}
