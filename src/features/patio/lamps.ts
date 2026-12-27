import { approach } from '../../lib/motion';
import { isLampOn } from '../../domain/light';

export interface Lamp {
  /** Centro del farol en píxeles de la foto. */
  x: number;
  y: number;
  width: number;
  /** Alto entre ancho de su recorte. */
  ratio: number;
  texture: number;
  /** Cuánto se mueve al mirar: más, si cuelga más cerca. */
  depth: number;
  wall: number;
}

const GLOBE = { ratio: 656 / 608, texture: 6 };
const HEX = { ratio: 576 / 484, texture: 7 };
const BELL = { ratio: 496 / 1064, texture: 8 };

export const LAMPS: readonly Lamp[] = [
  { ...HEX, x: 372, y: 350, width: 176, depth: 1.2, wall: 200 },
  { ...GLOBE, x: 975, y: 372, width: 236, depth: 1.5, wall: 210 },
  { ...GLOBE, x: 690, y: 196, width: 104, depth: 0.8, wall: 150 },
  { ...BELL, x: 1292, y: 520, width: 330, depth: 2, wall: 260 },
];

const PULL = 26;
const FRICTION = 0.9;

interface LampState {
  angle: number;
  speed: number;
  lit: number;
  isForced: boolean | null;
}

/** Péndulos que se encienden con la hora, o al tocarlos. */
export function createLamps() {
  const states: LampState[] = LAMPS.map(() => ({
    angle: 0,
    speed: 0,
    lit: 0,
    isForced: null,
  }));

  return {
    states,
    /** Cuánto más abajo cuelgan, en píxeles de la foto: en horizontal, la foto está subida. */
    drop: 0,
    toggle: (index: number, push: number, minutes: number) => {
      const state = states[index];
      if (!state) return;
      state.speed += push;
      state.isForced = !(state.isForced ?? isLampOn(index, minutes));
    },
    release: () => {
      for (const state of states) state.isForced = null;
    },
    step: (dt: number, time: number, push: number, minutes: number) => {
      states.forEach((state, i) => {
        const breeze = Math.sin(time * 0.7 + i * 1.9) * 0.05;
        state.speed += (-PULL * state.angle + breeze * 4 - push * 2.4) * dt;
        state.speed *= Math.exp(-FRICTION * dt);
        state.angle += state.speed * dt;
        const target = (state.isForced ?? isLampOn(i, minutes)) ? 1 : 0;
        state.lit = approach(state.lit, target, target ? 5 : 9, dt);
      });
    },
  };
}
