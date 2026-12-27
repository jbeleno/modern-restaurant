import {
  bookableDates,
  endOf,
  nearestSlot,
  reservationSchema,
  slotsOn,
} from '../../src/domain/booking';
import { toMinutes } from '../../src/domain/clock';
import type { WeeklyHours } from '../../src/domain/opening';
import { restaurant } from '../../src/content/restaurant';

const { hours, booking } = restaurant;
const FRIDAY = '2026-12-25';
const at = (time: string) => ({ date: FRIDAY, minutes: toMinutes(time) });

describe('slotsOn', () => {
  it('va de la apertura a la última mesa, cada media hora', () => {
    const slots = slotsOn('2026-12-28', hours, booking, at('10:00'));
    expect(slots.slice(0, 2)).toEqual(['11:00', '11:30']);
    expect(slots.at(-1)).toBe('20:00');
  });

  it('hoy respeta la antelación mínima', () => {
    expect(slotsOn(FRIDAY, hours, booking, at('18:10'))[0]).toBe('19:30');
    expect(slotsOn(FRIDAY, hours, booking, at('19:10'))).toEqual([]);
  });

  it('no ofrece horas en días pasados ni cerrados', () => {
    const closedMondays: WeeklyHours = { ...hours, 1: null };
    expect(slotsOn('2026-12-24', hours, booking, at('10:00'))).toEqual([]);
    expect(slotsOn('2026-12-28', closedMondays, booking, at('10:00'))).toEqual([]);
  });
});

describe('bookableDates', () => {
  it('empieza hoy mientras quede alguna hora y mañana si ya no', () => {
    expect(bookableDates(hours, booking, at('10:00'))[0]).toBe(FRIDAY);
    expect(bookableDates(hours, booking, at('19:10'))[0]).toBe('2026-12-26');
    expect(bookableDates(hours, booking, at('10:00'))).toHaveLength(booking.horizonDays);
  });
});

describe('reservationSchema', () => {
  const valid = {
    id: 'a1',
    createdAt: '2026-12-25T15:00:00.000Z',
    date: '2026-12-31',
    time: '20:00',
    party: 4,
    name: 'Ana',
  };

  it('acepta una reserva completa y recorta el nombre', () => {
    expect(reservationSchema.parse({ ...valid, name: '  Ana ' }).name).toBe('Ana');
  });

  it.each([
    ['fecha imposible', { date: '2026-02-30' }],
    ['hora imposible', { time: '25:00' }],
    ['cero personas', { party: 0 }],
    ['media persona', { party: 2.5 }],
    ['nombre de una letra', { name: ' A ' }],
  ])('rechaza %s', (_case, change) => {
    expect(reservationSchema.safeParse({ ...valid, ...change }).success).toBe(false);
  });
});

it('endOf suma la estancia en la zona del restaurante', () => {
  expect(
    endOf({ date: '2026-12-31', time: '20:00' }, booking, restaurant.timeZone).toISOString()
  ).toBe('2027-01-01T02:30:00.000Z');
});

describe('nearestSlot', () => {
  const slots = ['19:00', '19:30', '20:00'];

  it.each([
    ['19:40', '19:30'],
    ['19:50', '20:00'],
    ['20:20', '20:00'],
  ])('a las %s propone las %s', (time, slot) => {
    expect(nearestSlot(slots, toMinutes(time), booking)).toBe(slot);
  });

  it('no propone nada si la más cercana queda lejos o no hay ninguna', () => {
    expect(nearestSlot(slots, toMinutes('12:00'), booking)).toBeNull();
    expect(nearestSlot([], toMinutes('19:30'), booking)).toBeNull();
  });
});
