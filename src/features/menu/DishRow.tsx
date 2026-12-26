import { useRef } from 'react';
import type { Dish } from '../../domain/menu';
import { formatCop } from '../../domain/money';
import { MAX_PER_DISH, withQuantity } from '../../domain/order';
import { useStore } from '../../lib/persistentStore';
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
        action.current?.querySelector<HTMLElement>('button:last-of-type')?.focus();
      });
    }
  };

  return (
    <li className={styles.dish}>
      <h4 className={styles.name}>{dish.name}</h4>
      <p className={styles.price}>{formatCop(dish.price)}</p>
      <div className={styles.about}>
        {dish.featured && <p className={styles.featured}>Recomendado</p>}
        <p>{dish.description}</p>
      </div>
      <details className={styles.details}>
        <summary>Qué lleva</summary>
        <p>{dish.ingredients.join(', ')}.</p>
      </details>
      <div ref={action} className={styles.action}>
        {quantity === 0 ? (
          <button
            type="button"
            className={styles.add}
            aria-label={`Añadir a mi mesa: ${dish.name}`}
            onClick={() => {
              setQuantity(1);
            }}
          >
            Añadir
          </button>
        ) : (
          <Stepper label={dish.name} value={quantity} max={MAX_PER_DISH} onChange={setQuantity} />
        )}
      </div>
    </li>
  );
}
