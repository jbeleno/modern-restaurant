import { cx } from '../../lib/cx';
import styles from './ServedBowl.module.css';
import bowl from './images/cuenco-servido.avif';

/** El cuenco de la portada. Llega a la mesa cuando ya está guardada, con la luz de su hora. */
export function ServedBowl({ className }: { className: string | undefined }) {
  return (
    <div className={cx(styles.bowl, className)}>
      <img src={bowl} width={1000} height={807} alt="" />
    </div>
  );
}
