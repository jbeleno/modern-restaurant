import { menu } from '../../content/menu';
import { useVisibleSection } from '../../lib/useVisibleSection';
import { Photo } from '../../ui/Photo';
import styles from './Carta.module.css';
import { DishRow } from './DishRow';

const SECTION_IDS = menu.map(section => section.id);

export function Carta() {
  const visible = useVisibleSection(SECTION_IDS);
  return (
    <section id="carta" className={styles.carta} aria-labelledby="carta-title">
      <div className={styles.head}>
        <h2 id="carta-title" className={styles.title}>
          La carta
        </h2>
        <p className={styles.note}>
          Platos y precios de muestra. Añade lo que se te antoje y te sacamos la cuenta por persona.
        </p>
      </div>
      <div className={styles.nav}>
        <nav aria-label="Secciones de la carta">
          <ul>
            {menu.map(section => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  aria-current={visible === section.id ? 'true' : undefined}
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.photo}>
          <Photo
            name="pasta"
            alt="Fettuccine con salsa cremosa, tocineta y pétalos de flores"
            sizes="33vw"
          />
        </div>
      </div>
      <div className={styles.sections}>
        {menu.map(section => (
          <section key={section.id} id={section.id} className={styles.section}>
            <h3 className={styles.sectionTitle}>{section.title}</h3>
            <ul>
              {section.dishes.map(dish => (
                <DishRow key={dish.id} dish={dish} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
