import { z } from 'zod/mini';
import { allDishes } from './menu';
import type { Dish, Menu } from './menu';
import type { Cop } from './money';

export const MAX_PER_DISH = 20;
export const MAX_PEOPLE = 30;
/** Propina sugerida en Colombia: voluntaria y del 10 % como máximo (Ley 1935 de 2018). */
export const TIP_PERCENT = 10;

export const orderSchema = z.object({
  quantities: z.record(z.string(), z.int().check(z.positive(), z.maximum(MAX_PER_DISH))),
  people: z.int().check(z.positive(), z.maximum(MAX_PEOPLE)),
  withTip: z.boolean(),
});

export type Order = z.infer<typeof orderSchema>;

export const EMPTY_ORDER: Order = { quantities: {}, people: 2, withTip: false };

export interface Bill {
  lines: { dish: Dish; quantity: number; amount: Cop }[];
  count: number;
  subtotal: Cop;
  tip: Cop;
  total: Cop;
  /** Redondeado hacia arriba al peso, para que entre todos alcance. */
  perPerson: Cop;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function withQuantity(order: Order, dishId: string, quantity: number): Order {
  const { [dishId]: _previous, ...rest } = order.quantities;
  const next = clamp(quantity, 0, MAX_PER_DISH);
  return { ...order, quantities: next > 0 ? { ...rest, [dishId]: next } : rest };
}

export const withPeople = (order: Order, people: number): Order => ({
  ...order,
  people: clamp(people, 1, MAX_PEOPLE),
});

/** Los platos que ya no están en la carta no se cobran: un pedido guardado puede ser de una carta anterior. */
export function billFor(order: Order, menu: Menu): Bill {
  const lines = allDishes(menu).flatMap(dish => {
    const quantity = order.quantities[dish.id] ?? 0;
    return quantity > 0 ? [{ dish, quantity, amount: dish.price * quantity }] : [];
  });
  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
  const tip = order.withTip ? Math.round((subtotal * TIP_PERCENT) / 100) : 0;
  const total = subtotal + tip;
  return {
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    subtotal,
    tip,
    total,
    perPerson: Math.ceil(total / order.people),
  };
}
