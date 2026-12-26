import { toIcs } from '../../src/domain/ics';

const event = {
  uid: 'a1@burdo',
  createdAt: new Date('2026-12-25T15:00:00Z'),
  start: new Date('2027-01-01T01:00:00Z'),
  end: new Date('2027-01-01T02:30:00Z'),
  title: 'Mesa para 4, Burdo',
  description:
    'Línea uno\nLínea dos; con un texto lo bastante largo para que haya que partirlo en ñandú',
  location: 'Neiva, Huila',
};

describe('toIcs', () => {
  const ics = toIcs(event);

  it('escribe las horas en UTC', () => {
    expect(ics).toContain('DTSTART:20270101T010000Z');
    expect(ics).toContain('DTEND:20270101T023000Z');
  });

  it('escapa comas, puntos y comas y saltos de línea', () => {
    const unfolded = ics.replaceAll('\r\n ', '');
    expect(unfolded).toContain('SUMMARY:Mesa para 4\\, Burdo');
    expect(unfolded).toContain('Línea uno\\nLínea dos\\; con');
  });

  it('separa con CRLF y no pasa de 75 octetos por línea', () => {
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
    for (const line of ics.split('\r\n')) {
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    }
  });
});
