import { formatCop } from '../../src/domain/money';

describe('formatCop', () => {
  it.each([
    [0, '$\u00a00'],
    [900, '$\u00a0900'],
    [18_000, '$\u00a018.000'],
    [1_250_000, '$\u00a01.250.000'],
    [-4_000, '-$\u00a04.000'],
  ])('%i → %s', (amount, text) => {
    expect(formatCop(amount)).toBe(text);
  });
});
