import type { CSSProperties } from 'react';
import { menuNote, passing } from '../../content/house';
import type { MenuSection } from '../../domain/menu';
import { cx } from '../../lib/cx';
import { BareStage } from './BareStage';
import styles from './Chapter.module.css';
import { DishRow } from './DishRow';
import { PlateStage } from './PlateStage';

interface ChapterProps {
  section: MenuSection;
  /** El primero abre la carta: su plato y el título general ya van delante. */
  isFirst: boolean;
}

export function Chapter({ section, isFirst }: ChapterProps) {
  const { plate, joke, sign } = passing[section.id] ?? {};
  const title = <h3 className={styles.title}>{section.title}</h3>;
  return (
    <section
      id={section.id}
      className={cx(styles.chapter, isFirst && styles.first)}
      style={{ '--dishes': section.dishes.length } as CSSProperties}
    >
      {!isFirst && plate && joke && (
        <PlateStage plate={plate} joke={joke} isUnderNav>
          {title}
        </PlateStage>
      )}
      {!isFirst && sign && joke && (
        <BareStage sign={sign} joke={joke}>
          {title}
        </BareStage>
      )}
      <div className={styles.dishes}>
        {isFirst && (
          <>
            {title}
            <p className={styles.note}>{menuNote}</p>
          </>
        )}
        <ul>
          {section.dishes.map(dish => (
            <DishRow key={dish.id} dish={dish} />
          ))}
        </ul>
      </div>
    </section>
  );
}
