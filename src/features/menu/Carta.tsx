import { openingPlate } from '../../content/house';
import { menu } from '../../content/menu';
import { useVisibleSection } from '../../lib/useVisibleSection';
import styles from './Carta.module.css';
import { Chapter } from './Chapter';
import { PlateStage } from './PlateStage';

const SECTION_IDS = menu.map(section => section.id);

export function Carta() {
  const visible = useVisibleSection(SECTION_IDS);
  return (
    <section id="carta" className={styles.carta} aria-labelledby="carta-title">
      <div className={styles.opening}>
        <PlateStage plate={openingPlate.plate} joke={openingPlate.joke}>
          <h2 id="carta-title" className={styles.title}>
            La carta
          </h2>
        </PlateStage>
      </div>
      <nav className={styles.nav} aria-label="Secciones de la carta">
        <ul>
          {menu.map(section => (
            <li key={section.id}>
              <a href={`#${section.id}`} aria-current={visible === section.id ? 'true' : undefined}>
                {section.short ?? section.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {menu.map((section, index) => (
        <Chapter key={section.id} section={section} isFirst={index === 0} />
      ))}
    </section>
  );
}
