import { restaurant } from '../../src/content/restaurant';
import { toMinutes } from '../../src/domain/clock';
import type { WeeklyHours } from '../../src/domain/opening';
import { dayRange, whenToCome } from '../../src/domain/visit';

const SATURDAY = '2026-12-26';
const at = (time: string) => ({ date: SATURDAY, minutes: toMinutes(time) });
const plain = (text: string | null) => text?.replaceAll('\u00a0', ' ');
const closed: WeeklyHours = { 0: null, 1: null, 2: null, 3: null, 4: null, 5: null, 6: null };

describe('whenToCome', () => {
  it.each([
    ['13:00', 'Abierto hasta las 10:00 p. m.'],
    ['08:00', 'Hoy abrimos a las 11:00 a. m.'],
    ['23:00', 'Mañana abrimos a las 12:00 p. m.'],
  ])('a las %s invita a venir', (time, message) => {
    expect(plain(whenToCome(restaurant.hours, at(time)))).toBe(message);
  });

  it('si faltan días, dice cuál', () => {
    const hours: WeeklyHours = { ...closed, 4: { opens: '18:00', closes: '23:00' } };
    expect(plain(whenToCome(hours, at('13:00')))).toBe('Abrimos el jueves a las 6:00 p. m.');
  });

  it('no inventa nada si no abre nunca', () => {
    expect(whenToCome(closed, at('13:00'))).toBeNull();
  });
});

describe('dayRange', () => {
  it('es el turno de hoy', () => {
    expect(dayRange(restaurant.hours, at('13:00'))).toEqual({ from: 660, to: 1320 });
  });

  it('sin reloj, o en un día cerrado, usa un día normal', () => {
    expect(dayRange(restaurant.hours, null)).toEqual({ from: 660, to: 1260 });
    expect(dayRange(closed, at('13:00'))).toEqual({ from: 660, to: 1260 });
  });
});
