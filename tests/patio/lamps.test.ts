import { createLamps } from '../../src/features/patio/lamps';

const NIGHT = 20 * 60;
const NOON = 12 * 60;

function run(lamps: ReturnType<typeof createLamps>, seconds: number, minutes: number) {
  for (let i = 0; i < seconds * 60; i += 1) lamps.step(1 / 60, i / 60, 0, minutes);
}

test('se encienden de noche y se apagan de día', () => {
  const lamps = createLamps();
  run(lamps, 3, NIGHT);
  expect(lamps.states.every(({ lit }) => lit > 0.95)).toBe(true);
  run(lamps, 3, NOON);
  expect(lamps.states.every(({ lit }) => lit < 0.05)).toBe(true);
});

test('al tocar uno se apaga y se mece, hasta que cambia la hora', () => {
  const lamps = createLamps();
  run(lamps, 3, NIGHT);
  lamps.toggle(1, 1.6, NIGHT);
  lamps.step(1 / 60, 0, 0, NIGHT);
  expect(Math.abs(lamps.states[1]!.angle)).toBeGreaterThan(0.01);
  run(lamps, 3, NIGHT);
  expect(lamps.states[1]!.lit).toBeLessThan(0.05);
  expect(lamps.states[0]!.lit).toBeGreaterThan(0.95);

  lamps.release();
  run(lamps, 3, NIGHT);
  expect(lamps.states[1]!.lit).toBeGreaterThan(0.95);
});

test('un farol que no existe no rompe nada', () => {
  expect(() => {
    createLamps().toggle(99, 1, NIGHT);
  }).not.toThrow();
});
