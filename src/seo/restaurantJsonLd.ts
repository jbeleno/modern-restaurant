import type { Contact, Restaurant } from '../content/restaurant';
import type { Weekday } from '../domain/clock';
import type { Menu } from '../domain/menu';

const SCHEMA_DAYS: Record<Weekday, string> = {
  0: 'Sunday',
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
  6: 'Saturday',
};
const WEEK: readonly Weekday[] = [1, 2, 3, 4, 5, 6, 0];

const real = (contact: Contact) => (contact.sample ? undefined : contact.value);

/** schema.org/Restaurant. Los datos de ejemplo no salen: un buscador los daría por ciertos. */
export function restaurantJsonLd(restaurant: Restaurant, menu: Menu, images: readonly string[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': `${restaurant.url}/#restaurante`,
    name: restaurant.name,
    slogan: restaurant.tagline,
    description: restaurant.description,
    url: `${restaurant.url}/`,
    image: images,
    servesCuisine: restaurant.cuisine,
    priceRange: restaurant.priceRange,
    telephone: real(restaurant.phone),
    email: real(restaurant.email),
    address: {
      '@type': 'PostalAddress',
      streetAddress: real(restaurant.street),
      addressLocality: restaurant.city,
      addressRegion: restaurant.region,
      addressCountry: restaurant.country,
    },
    openingHoursSpecification: WEEK.flatMap(day => {
      const shift = restaurant.hours[day];
      return shift
        ? [{ '@type': 'OpeningHoursSpecification', dayOfWeek: SCHEMA_DAYS[day], ...shift }]
        : [];
    }),
    hasMenu: {
      '@type': 'Menu',
      url: `${restaurant.url}/#carta`,
      hasMenuSection: menu.map(section => ({
        '@type': 'MenuSection',
        name: section.title,
        hasMenuItem: section.dishes.map(dish => ({
          '@type': 'MenuItem',
          name: dish.name,
          description: dish.description,
          offers: { '@type': 'Offer', price: dish.price, priceCurrency: 'COP' },
        })),
      })),
    },
  };
}
