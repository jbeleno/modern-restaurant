import { LinkButton } from '../../ui/Button';
import styles from './NotFound.module.css';

export function NotFound() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Shhh. Aquí no hay nada.</h1>
      <p>La página que buscas no existe o cambió de sitio.</p>
      <LinkButton href="/">Volver a Burdo</LinkButton>
    </main>
  );
}
