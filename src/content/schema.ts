import { z } from 'zod';
import type { Restaurant } from './restaurant';
import type { Menu } from '../domain/menu';

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const contact = z.object({ value: z.string().min(1), sample: z.boolean() });

const shift = z
  .object({ opens: time, closes: time })
  .refine(({ opens, closes }) => opens < closes, 'El turno cierra antes de abrir');

const dish = z.strictObject({
  id: slug,
  name: z.string().min(1),
  description: z.string().min(1),
  price: z.int().positive().multipleOf(100, 'El precio va en pesos enteros, sin centavos'),
  ingredients: z.array(z.string().min(1)).min(1),
  featured: z.boolean().optional(),
});

const uniqueIds = (items: readonly { id: string }[]) =>
  new Set(items.map(item => item.id)).size === items.length;

export const menuSchema = z
  .array(
    z.strictObject({
      id: slug,
      title: z.string().min(1),
      short: z.string().min(1).max(18).optional(),
      dishes: z.array(dish).min(1),
    })
  )
  .min(1)
  .refine(uniqueIds, 'Hay dos secciones con el mismo id')
  .refine(
    sections => uniqueIds(sections.flatMap(section => section.dishes)),
    'Hay dos platos con el mismo id'
  );

export const restaurantSchema = z.strictObject({
  name: z.string().min(1),
  tagline: z.string().min(1),
  description: z.string().min(50).max(160),
  url: z.url({ protocol: /^https$/ }).refine(url => !url.endsWith('/'), 'Sin barra al final'),
  timeZone: z.string().refine(zone => Intl.supportedValuesOf('timeZone').includes(zone)),
  cuisine: z.string().min(1),
  priceRange: z.enum(['$', '$$', '$$$', '$$$$']),
  city: z.string().min(1),
  region: z.string().min(1),
  country: z.string().length(2),
  street: contact,
  phone: contact,
  email: contact,
  hours: z.record(z.enum(['0', '1', '2', '3', '4', '5', '6']), shift.nullable()),
  booking: z.strictObject({
    horizonDays: z.int().positive().max(60),
    slotMinutes: z.int().positive(),
    leadMinutes: z.int().nonnegative(),
    lastSeatingMinutes: z.int().nonnegative(),
    stayMinutes: z.int().positive(),
    maxParty: z.int().positive(),
  }),
});

/** Lanza si el contenido no cumple el modelo. Corre en los tests y antes de prerenderizar, nunca en el navegador. */
export function assertContent(restaurant: Restaurant, menu: Menu): void {
  restaurantSchema.parse(restaurant);
  menuSchema.parse(menu);
}
