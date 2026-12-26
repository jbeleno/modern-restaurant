import { Photo } from '../../ui/Photo';
import styles from './Kitchen.module.css';

export function Kitchen() {
  return (
    <section className={styles.table} aria-label="De la cocina">
      <Photo
        name="calderos"
        alt="Dos calderos de hierro sobre la mesa: arroz con verduras y mariscos en salsa"
        sizes="(min-width: 52rem) 50vw, 100vw"
      />
      <Photo
        name="salmon"
        alt="Salmón a la plancha sobre arroz cremoso, coronado con fideos crocantes y una flor violeta"
        sizes="(min-width: 52rem) 25vw, 50vw"
      />
      <Photo
        name="empanadas"
        alt="Cuenco con empanadas, carne crocante, guacamole y encurtido de cebolla morada"
        sizes="(min-width: 52rem) 25vw, 50vw"
      />
    </section>
  );
}
