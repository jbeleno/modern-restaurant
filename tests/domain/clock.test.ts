import {
  addDays,
  clockIn,
  formatDate,
  formatTime,
  instantOf,
  weekdayOf,
} from '../../src/domain/clock';

describe('clock', () => {
  it('lee la fecha y la hora de Neiva, no la del navegador', () => {
    expect(clockIn('America/Bogota', new Date('2026-12-26T03:30:00Z'))).toEqual({
      date: '2026-12-25',
      minutes: 22 * 60 + 30,
    });
  });

  it('marca la medianoche como 0 minutos y no como las 24', () => {
    expect(clockIn('America/Bogota', new Date('2026-12-26T05:00:00Z'))).toEqual({
      date: '2026-12-26',
      minutes: 0,
    });
  });

  it('suma días cruzando mes, año y bisiesto', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });

  it('sabe en qué día de la semana cae una fecha', () => {
    expect(weekdayOf('2026-12-27')).toBe(0);
    expect(weekdayOf('2026-12-28')).toBe(1);
  });

  it('convierte la hora local en un instante real', () => {
    expect(instantOf('2026-12-31', '20:30', 'America/Bogota').toISOString()).toBe(
      '2027-01-01T01:30:00.000Z'
    );
  });

  it('escribe la hora en 12 horas', () => {
    expect(formatTime('00:00')).toBe('12:00\u00a0a.\u00a0m.');
    expect(formatTime('12:00')).toBe('12:00\u00a0p.\u00a0m.');
    expect(formatTime('20:30')).toBe('8:30\u00a0p.\u00a0m.');
  });

  it('escribe la fecha en español', () => {
    expect(formatDate('2026-12-31', { weekday: 'long', day: 'numeric', month: 'long' })).toBe(
      'jueves, 31 de diciembre'
    );
  });
});
