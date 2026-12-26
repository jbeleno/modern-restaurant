import { toMinutes } from '../../src/domain/clock';
import { groupHours, openingStatus } from '../../src/domain/opening';
import type { WeeklyHours } from '../../src/domain/opening';
import { restaurant } from '../../src/content/restaurant';

const at = (date: string, time: string) => ({ date, minutes: toMinutes(time) });
const FRIDAY = '2026-12-25';
const SATURDAY = '2026-12-26';

describe('openingStatus', () => {
  it('está abierto desde la hora de apertura y hasta justo antes del cierre', () => {
    expect(openingStatus(restaurant.hours, at(FRIDAY, '11:00'))).toEqual({
      isOpen: true,
      closesAt: '21:00',
    });
    expect(openingStatus(restaurant.hours, at(FRIDAY, '20:59'))?.isOpen).toBe(true);
    expect(openingStatus(restaurant.hours, at(FRIDAY, '21:00'))?.isOpen).toBe(false);
  });

  it('antes de abrir anuncia la apertura de hoy', () => {
    expect(openingStatus(restaurant.hours, at(FRIDAY, '08:00'))).toEqual({
      isOpen: false,
      opensAt: '11:00',
      opensOn: FRIDAY,
      daysAhead: 0,
    });
  });

  it('después de cerrar anuncia la del día siguiente, con su horario', () => {
    expect(openingStatus(restaurant.hours, at(SATURDAY, '22:10'))).toEqual({
      isOpen: false,
      opensAt: '12:00',
      opensOn: '2026-12-27',
      daysAhead: 1,
    });
  });

  it('salta los días cerrados y devuelve null si no abre nunca', () => {
    const closed: WeeklyHours = { 0: null, 1: null, 2: null, 3: null, 4: null, 5: null, 6: null };
    const onlyFridays: WeeklyHours = { ...closed, 5: { opens: '18:00', closes: '23:00' } };
    expect(openingStatus(onlyFridays, at(FRIDAY, '23:30'))).toMatchObject({ daysAhead: 7 });
    expect(openingStatus(closed, at(FRIDAY, '12:00'))).toBeNull();
  });
});

describe('groupHours', () => {
  it('junta días seguidos con el mismo turno y no mezcla los cerrados', () => {
    const long = { opens: '11:00', closes: '22:00' };
    const hours: WeeklyHours = { 1: null, 2: null, 3: long, 4: long, 5: long, 6: long, 0: null };
    expect(groupHours(hours)).toEqual([
      { days: [1, 2], shift: null },
      { days: [3, 4, 5, 6], shift: long },
      { days: [0], shift: null },
    ]);
  });
});
