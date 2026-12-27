import { useRef } from 'react';
import { hasMoreToTell, ingredientList } from '../../domain/menu';
import type { Dish } from '../../domain/menu';
import { formatCop } from '../../domain/money';
import { MAX_PER_DISH, withQuantity } from '../../domain/order';
import { useStore } from '../../lib/store';
import { Stepper } from '../../ui/Stepper';
import { orderStore } from '../site/stores';
import styles from './DishRow.module.css';

export function DishRow({ dish }: { dish: Dish }) {
  const order = useStore(orderStore);
  const quantity = order.quantities[dish.id] ?? 0;
  const action = useRef<HTMLDivElement>(null);
  const setQuantity = (next: number) => {
    orderStore.set(withQuantity(order, dish.id, next));
    // El botón pulsado se cambia por otro control: el foco pasa a su último botón, que es el de añadir.
    if (quantity === 0 || next === 0) {
      requestAnimationFrame(() => {
        action.current
          ?.querySelector<HTMLElement>('button:last-of-type')
          ?.focus({ preventScroll: true });
      });
    }
  };

  return (
    <li className={styles.dish} data-dish={dish.id} data-added={quantity > 0}>
      <h4 className={styles.name}>{dish.name}</h4>
      <p className={styles.price}>{formatCop(dish.price)}</p>
      {dish.featured && <p className={styles.featured}>Recomendado</p>}
      <div className={styles.about}>
        <p>{dish.description}</p>{' '}
        {hasMoreToTell(dish) && (
          <details>
            <summary>Qué lleva</summary>
            <p>{ingredientList(dish)}</p>
          </details>
        )}
      </div>
      <div ref={action} className={styles.action}>
        {quantity === 0 ? (
          <button
            type="button"
            className={styles.add}
            aria-label={`Añadir a la cuenta: ${dish.name}`}
            onClick={() => {
              setQuantity(1);
            }}
          >
            <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
              <path d="M8 1v14M1 8h14" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
        ) : (
          <Stepper label={dish.name} value={quantity} max={MAX_PER_DISH} onChange={setQuantity} />
        )}
      </div>
    </li>
  );
}
