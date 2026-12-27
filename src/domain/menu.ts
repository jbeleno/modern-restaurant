import type { Cop } from './money';

export interface Dish {
  id: string;
  name: string;
  description: string;
  price: Cop;
  ingredients: readonly string[];
  /** Se marca como recomendado en la carta. */
  featured?: boolean;
}

export interface MenuSection {
  id: string;
  title: string;
  /** Para el índice de la carta, si el título no cabe. */
  short?: string;
  dishes: readonly Dish[];
}

export type Menu = readonly MenuSection[];

/** «Gallina criolla, yuca fresca y cilantro.» */
export function ingredientList({ ingredients }: Dish): string {
  const [first = '', ...rest] = ingredients;
  const lower = rest.map(name => name.charAt(0).toLowerCase() + name.slice(1));
  const last = lower.pop();
  if (last === undefined) return `${first}.`;
  return `${[first, ...lower].join(', ')} ${/^h?i(?![aeo])/i.test(last) ? 'e' : 'y'} ${last}.`;
}

/** Si algún ingrediente no se nombra ya en la carta. */
export function hasMoreToTell({ name, description, ingredients }: Dish): boolean {
  const told = `${name} ${description}`.toLowerCase();
  return ingredients.some(ingredient => !told.includes(ingredient.toLowerCase()));
}

export const allDishes = (menu: Menu): Dish[] => menu.flatMap(section => section.dishes);
