import { menu } from '../../src/content/menu';
import { restaurant } from '../../src/content/restaurant';
import { assertContent, menuSchema } from '../../src/content/schema';

describe('contenido', () => {
  it('cumple el modelo', () => {
    expect(() => {
      assertContent(restaurant, menu);
    }).not.toThrow();
  });

  it('el modelo rechaza ids repetidos y precios que no son pesos enteros', () => {
    const [section] = menu;
    const [dish] = section!.dishes;
    expect(menuSchema.safeParse([{ ...section, dishes: [dish, dish] }]).success).toBe(false);
    expect(
      menuSchema.safeParse([{ ...section, dishes: [{ ...dish, price: 17_999.5 }] }]).success
    ).toBe(false);
  });
});
