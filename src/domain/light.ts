import { smoothstep } from './math';

const FIRST_LAMP = 17 * 60 + 25;
const LAMP_EVERY = 13;

/** La portada entra con el último sol y anochece sola. */
export const NIGHTFALL = { from: 17 * 60 + 22, to: 18 * 60 + 32, seconds: 2.1 };

/** Con los faroles ya encendidos: así se enseña el patio si nadie elige hora. */
export const EVENING = 19 * 60 + 30;
export const LIGHTS_ON = 17 * 60 + 30;

export interface Light {
  /** Sol directo: 1 a mediodía, 0 de noche. */
  sun: number;
  /** Tono dorado de la última hora. */
  gold: number;
  /** El rato azul entre el sol y la noche. */
  dusk: number;
}

/** En Neiva, a 2,9° del ecuador, el sol se pone hacia las seis todo el año. */
export const lightAt = (minutes: number): Light => ({
  sun: 1 - smoothstep(17 * 60, 18 * 60 + 20, minutes),
  gold: smoothstep(15 * 60 + 50, 17 * 60 + 25, minutes),
  dusk: smoothstep(17 * 60 + 20, 18 * 60 + 5, minutes) - smoothstep(18 * 60 + 15, 19 * 60, minutes),
});

/** Los faroles se encienden de uno en uno mientras cae el sol. */
export const isLampOn = (lamp: number, minutes: number) =>
  minutes >= FIRST_LAMP + lamp * LAMP_EVERY;

/** Cuánto se han corrido las sombras desde la una de la tarde, en píxeles de la foto. */
export const shadowDrift = (minutes: number) => ((minutes - 13 * 60) / 60) * 5;
