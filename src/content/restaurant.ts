import type { BookingPolicy } from '../domain/booking';
import type { WeeklyHours } from '../domain/opening';

/** Dato de contacto. `sample` marca los inventados: se enseñan rotulados, sin enlace y fuera de los datos estructurados. */
export interface Contact {
  value: string;
  sample: boolean;
}

export interface Restaurant {
  name: string;
  tagline: string;
  description: string;
  url: string;
  timeZone: string;
  cuisine: string;
  priceRange: '$' | '$$' | '$$$' | '$$$$';
  city: string;
  region: string;
  country: string;
  street: Contact;
  phone: Contact;
  email: Contact;
  hours: WeeklyHours;
  booking: BookingPolicy;
}

const weekday = { opens: '11:00', closes: '21:00' };

export const restaurant: Restaurant = {
  name: 'Burdo Neiva',
  tagline: 'Cocina irreverente',
  description:
    'Cocina irreverente en Neiva, Huila: sabores de la región con ingredientes frescos y recetas tradicionales. Mire la carta y guarde su mesa.',
  url: 'https://modern-restaurant-xi.vercel.app',
  timeZone: 'America/Bogota',
  cuisine: 'Colombiana',
  priceRange: '$$',
  city: 'Neiva',
  region: 'Huila',
  country: 'CO',
  street: { value: 'Calle 5 #8-15, Centro', sample: true },
  phone: { value: '+57 300 123 4567', sample: true },
  email: { value: 'info@burdoneiva.com', sample: true },
  hours: {
    1: weekday,
    2: weekday,
    3: weekday,
    4: weekday,
    5: weekday,
    6: { opens: '11:00', closes: '22:00' },
    0: { opens: '12:00', closes: '20:00' },
  },
  booking: {
    horizonDays: 21,
    slotMinutes: 30,
    leadMinutes: 60,
    lastSeatingMinutes: 60,
    stayMinutes: 90,
    maxParty: 10,
  },
};
