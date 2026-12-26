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
  dishes: readonly Dish[];
}

export type Menu = readonly MenuSection[];

export const allDishes = (menu: Menu): Dish[] => menu.flatMap(section => section.dishes);
