import { useRef, useState } from 'react';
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
import type { Order } from '../../domain/order';
import { useStore } from '../../lib/store';
import { Button, LinkButton } from '../../ui/Button';
import { Sheet } from '../../ui/Sheet';
import { Stepper } from '../../ui/Stepper';
import { UndoNotice } from '../../ui/UndoNotice';
import { ReserveLink } from '../booking/ReserveLink';
import { useActiveReservation } from '../booking/useActiveReservation';
import { orderStore } from '../site/stores';
import styles from './OrderSheet.module.css';

interface OrderSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onReserve: () => void;
}

export function OrderSheet({ isOpen, onClose, onReserve }: OrderSheetProps) {
  const order = useStore(orderStore);
  const bill = billFor(order, menu);
  const { maxParty } = restaurant.booking;
  const hasTable = useActiveReservation() !== null;
  /** La cuenta que había antes de vaciarla. */
  const [emptied, setEmptied] = useState<Order | null>(null);
  const content = useRef<HTMLDivElement>(null);
  const close = () => {
    setEmptied(null);
    onClose();
  };
  /** Lo pulsado desaparece con su línea: sin esto, el foco se sale de la hoja. */
  const keepFocus = () => {
    requestAnimationFrame(() => content.current?.focus());
  };

  return (
    <Sheet isOpen={isOpen} onClose={close} title="La cuenta">
      <div ref={content} tabIndex={-1} className={styles.content}>
        {bill.count === 0 ? (
          <div className={styles.empty}>
            {emptied && (
              <UndoNotice
                onUndo={() => {
                  orderStore.set(emptied);
                  setEmptied(null);
                  keepFocus();
                }}
              >
                Cuenta vacía.
              </UndoNotice>
            )}
            <p>
              Aquí va la cuenta de lo que añada de la carta. Por ahora es la más barata de Neiva.
            </p>
            <LinkButton href="#carta" onClick={close}>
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
                      if (next > 0) return;
                      setEmptied(order);
                      keepFocus();
                    }}
                  />
                </li>
              ))}
            </ul>
            <div className={styles.people}>
              {/* Con la mesa guardada ya se sabe cuántos van: aquí se divide. */}
              <span>{hasTable ? '¿Entre cuántos pagan?' : '¿Cuántos son?'}</span>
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
            <p className={styles.advice}>
              Haga cuentas ahora: después del postre nadie sabe sumar.
            </p>
            <div className={styles.actions}>
              <ReserveLink onReserve={onReserve}>Reservar mesa para {order.people}</ReserveLink>
              <Button
                look="line"
                onClick={() => {
                  setEmptied(order);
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
