import {
  EMPTY_ORDER,
  MAX_PER_DISH,
  billFor,
  orderSchema,
  withPeople,
  withQuantity,
} from '../../src/domain/order';
import type { Menu } from '../../src/domain/menu';

const dish = (id: string, price: number) => ({
  id,
  price,
  name: id,
  description: id,
  ingredients: [id],
});
const menu: Menu = [
  { id: 's', title: 'S', dishes: [dish('sancocho', 18_000), dish('jugo', 4_000)] },
];

describe('billFor', () => {
  const order = withQuantity(withQuantity(EMPTY_ORDER, 'sancocho', 2), 'jugo', 1);

  it('suma platos y reparte', () => {
    expect(billFor(order, menu)).toMatchObject({
      count: 3,
      subtotal: 40_000,
      tip: 0,
      total: 40_000,
      perPerson: 20_000,
    });
  });

  it('añade la propina solo si se pide', () => {
    expect(billFor({ ...order, withTip: true }, menu)).toMatchObject({ tip: 4_000, total: 44_000 });
  });

  it('redondea el reparto hacia arriba para que alcance', () => {
    const bill = billFor(withPeople(order, 3), menu);
    expect(bill.perPerson).toBe(13_334);
    expect(bill.perPerson * 3).toBeGreaterThanOrEqual(bill.total);
  });

  it('ignora platos que ya no están en la carta', () => {
    expect(billFor(withQuantity(order, 'retirado', 5), menu).subtotal).toBe(40_000);
  });
});

describe('withQuantity y withPeople', () => {
  it('quita el plato al llegar a cero y no pasa del máximo', () => {
    const one = withQuantity(EMPTY_ORDER, 'jugo', 1);
    expect(withQuantity(one, 'jugo', 0).quantities).toEqual({});
    expect(withQuantity(one, 'jugo', 999).quantities.jugo).toBe(MAX_PER_DISH);
  });

  it('siempre hay al menos una persona', () => {
    expect(withPeople(EMPTY_ORDER, 0).people).toBe(1);
  });
});

it('orderSchema rechaza lo que no puede venir de la app', () => {
  expect(orderSchema.safeParse(EMPTY_ORDER).success).toBe(true);
  expect(orderSchema.safeParse({ ...EMPTY_ORDER, people: 0 }).success).toBe(false);
  expect(orderSchema.safeParse({ ...EMPTY_ORDER, quantities: { jugo: -1 } }).success).toBe(false);
});
