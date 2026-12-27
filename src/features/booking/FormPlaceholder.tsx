import styles from './FormPlaceholder.module.css';

/** Mientras llega el reloj, el hueco del formulario; si no va a llegar, por qué no hay formulario. */
export function FormPlaceholder() {
  return (
    <div className={styles.placeholder}>
      <p className={styles.reason}>Para elegir día y hora hace falta JavaScript.</p>
      <div className={styles.rows} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
