import { NIGHTFALL, isLampOn, lightAt } from '../../src/domain/light';

const at = (hours: number, minutes = 0) => hours * 60 + minutes;

describe('luz del patio', () => {
  it('es pleno sol al mediodía, sin faroles', () => {
    expect(lightAt(at(12))).toEqual({ sun: 1, gold: 0, dusk: 0 });
    expect(isLampOn(0, at(12))).toBe(false);
  });

  it('es de noche a las siete y media, con todos los faroles', () => {
    const { sun, dusk } = lightAt(at(19, 30));
    expect(sun).toBe(0);
    expect(dusk).toBe(0);
    expect([0, 1, 2, 3].every(lamp => isLampOn(lamp, at(19, 30)))).toBe(true);
  });

  it('enciende los faroles de uno en uno mientras cae el sol', () => {
    const lit = [0, 1, 2, 3].filter(lamp => isLampOn(lamp, at(17, 45)));
    expect(lit).toEqual([0, 1]);
  });

  it('la portada entra con sol y sin faroles, y acaba de noche', () => {
    expect(lightAt(NIGHTFALL.from).sun).toBeGreaterThan(0.7);
    expect([0, 1, 2, 3].some(lamp => isLampOn(lamp, NIGHTFALL.from))).toBe(false);
    expect(lightAt(NIGHTFALL.to).sun).toBe(0);
    expect([0, 1, 2, 3].every(lamp => isLampOn(lamp, NIGHTFALL.to))).toBe(true);
  });
});
