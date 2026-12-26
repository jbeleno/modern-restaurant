/** Muelle con amortiguación crítica, muestreado para `easing: linear(...)`: llega sin rebote. */
export const SPRING = `linear(${Array.from({ length: 21 }, (_, i) => {
  const t = (i / 20) * 7;
  return i === 20 ? '1' : (1 - (1 + t) * Math.exp(-t)).toFixed(4);
}).join(',')})`;

/** Dónde se pararía el dedo si el gesto siguiera por inercia, en px. */
export const projectedTravel = (velocityPxPerMs: number, deceleration = 0.998): number =>
  (velocityPxPerMs * deceleration) / (1 - deceleration);

/** Resistencia al tirar más allá del tope. */
export const rubberband = (overshoot: number, dimension: number): number =>
  (overshoot * dimension * 0.55) / (dimension + 0.55 * Math.abs(overshoot));
