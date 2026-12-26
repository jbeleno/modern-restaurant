import { useRef } from 'react';
import { menu } from '../../content/menu';
import { restaurant } from '../../content/restaurant';
import { formatCop } from '../../domain/money';
import {
  EMPTY_ORDER,
  MAX_PER_DISH,
  TIP_PERCENT,
  billFor,
  withPeople,
  withQuantity,
} from '../../domain/order';
import { useStore } from '../../lib/persistentStore';
import { Button, LinkButton } from '../../ui/Button';
import { Sheet } from '../../ui/Sheet';
import { Stepper } from '../../ui/Stepper';
import { orderStore } from '../site/stores';
import styles from './OrderSheet.module.css';

export function OrderSheet({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const order = useStore(orderStore);
  const bill = billFor(order, menu);
  const { maxParty } = restaurant.booking;
  const content = useRef<HTMLDivElement>(null);
  /** Lo pulsado desaparece con su línea: sin esto, el foco se sale de la hoja. */
  const keepFocus = () => {
    requestAnimationFrame(() => content.current?.focus());
  };

  return (
    <Sheet isOpen={isOpen} onClose={onClose} title="Mi mesa">
      <div ref={content} tabIndex={-1} className={styles.content}>
        {bill.count === 0 ? (
          <div className={styles.empty}>
            <p>Aquí va la cuenta de lo que añadas de la carta.</p>
            <LinkButton href="#carta" onClick={onClose}>
              Ver la carta
            </LinkButton>
          </div>
        ) : (
          <>
            <ul className={styles.lines}>
              {bill.lines.map(({ dish, quantity, amount }) => (
                <li key={dish.id} className={styles.line}>
                  <span className={styles.name}>{dish.name}</span>
                  <span className={styles.amount}>{formatCop(amount)}</span>
                  <Stepper
                    label={dish.name}
                    value={quantity}
                    max={MAX_PER_DISH}
                    onChange={next => {
                      orderStore.set(withQuantity(order, dish.id, next));
                      if (next === 0) keepFocus();
                    }}
                  />
                </li>
              ))}
            </ul>
            <div className={styles.people}>
              <span>¿Cuántos son?</span>
              <Stepper
                label="personas"
                value={order.people}
                min={1}
                max={maxParty}
                onChange={people => {
                  orderStore.set(withPeople(order, people));
                }}
              />
            </div>
            <label className={styles.tip}>
              <input
                type="checkbox"
                checked={order.withTip}
                onChange={event => {
                  orderStore.set({ ...order, withTip: event.target.checked });
                }}
              />
              Sumar propina voluntaria del {TIP_PERCENT} %
            </label>
            <dl className={styles.totals}>
              {bill.tip > 0 && (
                <div>
                  <dt>Propina</dt>
                  <dd>{formatCop(bill.tip)}</dd>
                </div>
              )}
              <div>
                <dt>Total</dt>
                <dd>{formatCop(bill.total)}</dd>
              </div>
              <div className={styles.each}>
                <dt>Por persona</dt>
                <dd>{formatCop(bill.perPerson)}</dd>
              </div>
            </dl>
            <div className={styles.actions}>
              <LinkButton href="#reservar" onClick={onClose}>
                Reservar mesa para {order.people}
              </LinkButton>
              <Button
                look="line"
                onClick={() => {
                  orderStore.set({ ...EMPTY_ORDER, people: order.people });
                  keepFocus();
                }}
              >
                Vaciar
              </Button>
            </div>
          </>
        )}
      </div>
    </Sheet>
  );
}
