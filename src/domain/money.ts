/** Pesos colombianos enteros: la carta no maneja centavos. */
export type Cop = number;

/** Formato propio y no `Intl`: el espacio que pone cambia entre Node y el navegador y rompería la hidratación. */
export function formatCop(amount: Cop): string {
  const digits = Math.abs(amount)
    .toString()
    .replace(/\B(?=(\d{3})+$)/g, '.');
  return `${amount < 0 ? '-' : ''}$\u00a0${digits}`;
}
