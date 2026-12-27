import { LinkButton } from '../../ui/Button';
import { NeonText } from '../../ui/NeonText';
import { PatioFrame } from '../patio/PatioFrame';
import { PatioStill } from '../patio/PatioStill';
import { EVENING } from '../../domain/light';
import styles from './NotFound.module.css';

/** Página de las rutas que no existen: el patio de noche, sin nadie. Solo se pinta al prerenderizar. */
export function NotFound() {
  return (
    <main className={styles.missing}>
      <PatioFrame>
        <PatioStill minutes={EVENING} />
      </PatioFrame>
      <div className={styles.words}>
        <h1>
          <NeonText as="span" className={styles.hush}>
            Shhh.
          </NeonText>{' '}
          Aquí no hay nada.
        </h1>
        <p>La página que busca no existe o cambió de sitio.</p>
        <LinkButton href="/">Volver a Burdo</LinkButton>
      </div>
    </main>
  );
}
