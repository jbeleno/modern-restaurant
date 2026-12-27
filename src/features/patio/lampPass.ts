import type { Program } from '../../lib/webgl/gl';
import { smoothstep } from '../../domain/math';
import type { createLamps } from './lamps';
import { LAMPS } from './lamps';

const CABLE = 0;
const SHADE = 1;
const GLOW = 2;
const BULB = 3;
const CABLE_WIDTH = 3;
const CABLE_ABOVE = 400;
const BULB_SIZE = 62;
const FIRST_BULB = 17 * 60 + 40;

const GARLANDS = [
  { from: [-40, 236], to: [640, 70], sag: 96, bulbs: 11 },
  { from: [640, 70], to: [1400, 330], sag: 120, bulbs: 13 },
] as const;

/** Cómo pasar de píxeles de la foto a píxeles del lienzo, según a dónde se mire. */
export interface View {
  x: number;
  y: number;
  scale: number;
  look: { x: number; y: number };
}

interface Sprite {
  x: number;
  y: number;
  width: number;
  height: number;
  drop?: number;
  angle?: number;
  lit?: number;
}

/** Faroles, cables, resplandores y guirnaldas, por encima del patio. */
export function createLampPass(
  gl: WebGL2RenderingContext,
  program: Program,
  lamps: ReturnType<typeof createLamps>
) {
  const draw = (kind: number, { x, y, width, height, drop = 0, angle = 0, lit = 1 }: Sprite) => {
    program.int('uKind', kind);
    program.float('uHook', x, y);
    program.float('uSize', width, height);
    program.float('uDrop', drop);
    program.float('uAngle', angle);
    program.float('uLit', lit);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const place = (view: View, x: number, y: number, depth: number) => ({
    x: view.x + (x - view.look.x * depth) * view.scale,
    y: view.y + (y - view.look.y * depth) * view.scale,
  });

  const drawGarlands = (view: View, minutes: number, time: number) => {
    const size = BULB_SIZE * view.scale;
    GARLANDS.forEach(({ from, to, sag, bulbs }, garland) => {
      for (let i = 0; i < bulbs; i += 1) {
        const t = i / bulbs;
        const x = from[0] + (to[0] - from[0]) * t;
        const y = from[1] + (to[1] - from[1]) * t + sag * 4 * t * (1 - t);
        const startsAt = FIRST_BULB + (i + garland * 11) * 1.5;
        const lit = smoothstep(startsAt, startsAt + 10, minutes);
        const sway = Math.sin(time * 0.8 + i) * 1.6;
        draw(BULB, { ...place(view, x, y + sway, 1.1), width: size, height: size, lit });
      }
    });
  };

  const drawLamps = (view: View) => {
    const k = view.scale;
    LAMPS.forEach(({ x, y, width, ratio, texture, depth }, i) => {
      const state = lamps.states[i];
      if (!state) return;
      const hook = place(view, x, 0, depth);
      const drop = (y + lamps.drop) * k;
      const height = width * ratio * k;
      const swing = { angle: state.angle, lit: state.lit };
      const cable = drop - height * 0.36;
      draw(CABLE, {
        x: hook.x,
        y: hook.y - CABLE_ABOVE * k,
        width: CABLE_WIDTH * k,
        height: cable + CABLE_ABOVE * k,
        drop: (cable + CABLE_ABOVE * k) / 2,
        angle: state.angle,
      });
      const glow = width * 4.4 * k;
      draw(GLOW, { ...hook, width: glow, height: glow, drop, ...swing });
      program.int('uLamp', texture);
      draw(SHADE, { ...hook, width: width * k, height, drop, ...swing });
    });
  };

  return (view: View, minutes: number, time: number) => {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    drawGarlands(view, minutes, time);
    drawLamps(view);
    gl.disable(gl.BLEND);
  };
}
