import type { ComponentProps } from 'react';
import { cx } from '../lib/cx';
import styles from './Button.module.css';

interface Look {
  /** `solid` para la acción principal de la pantalla; `line` para el resto. */
  look?: 'solid' | 'line';
}

export function Button({ look = 'solid', className, ...props }: ComponentProps<'button'> & Look) {
  return <button type="button" className={cx(styles.button, styles[look], className)} {...props} />;
}

export function LinkButton({
  look = 'solid',
  className,
  children,
  ...props
}: ComponentProps<'a'> & Look) {
  return (
    <a className={cx(styles.button, styles[look], className)} {...props}>
      {children}
    </a>
  );
}
