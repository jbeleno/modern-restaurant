/** Pantalla ancha, o móvil tumbado. Las hojas de estilo repiten esta misma consulta. */
export const WIDE = '(min-width: 52rem), (min-aspect-ratio: 5/4)';

/** Escritorio: el formulario va al lado del patio y las hojas, a la derecha. */
export const DESKTOP = '(min-width: 52rem)';

const REDUCED = '(prefers-reduced-motion: reduce)';
export const REDUCED_WIDE = `${REDUCED} and (min-width: 52rem), ${REDUCED} and (min-aspect-ratio: 5/4)`;
export { REDUCED as REDUCED_MOTION };
