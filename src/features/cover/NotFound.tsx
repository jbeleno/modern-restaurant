import { LinkButton } from '../../ui/Button';
import styles from './Cover.module.css';

/** Portada de las rutas que no existen. Comparte hoja con la portada: solo se pinta al prerenderizar. */
export function NotFound() {
  return (
    <main className={styles.missing}>
      <h1 className={styles.missingTitle}>Shhh. Aquí no hay nada.</h1>
      <p>La página que buscas no existe o cambió de sitio.</p>
      <LinkButton href="/">Volver a Burdo</LinkButton>
    </main>
  );
}
