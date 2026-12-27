import { createContext, createProgram, loadTextures } from '../../lib/webgl/gl';
import { runLoop } from '../../lib/webgl/loop';
import { clamp } from '../../domain/math';
import { WIDE } from '../../lib/media';
import { approach, trackTilt } from '../../lib/motion';
import quad from '../../lib/webgl/quad.vert.glsl?raw';
import lampFragment from './shaders/lamp.frag.glsl?raw';
import lampVertex from './shaders/lamp.vert.glsl?raw';
import { createLampPass } from './lampPass';
import { LAMPS, createLamps } from './lamps';
import { NIGHTFALL, lightAt, shadowDrift } from '../../domain/light';
import patioFragment from './shaders/patio.frag.glsl?raw';

const PHOTO_WIDTH = 1350;
const LOOK = { x: 15, y: 8 };
const PATIO_UNITS = ['uPatio', 'uPatioMap', 'uFace', 'uFaceMap', 'uFaceDepth', 'uInside'];
const WIDE_DROP = 128;
const NEON_REACH = 150;

export interface PatioElements {
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  photo: HTMLElement;
  /** El letrero: alumbra lo que tiene detrás. */
  neon: HTMLElement;
}

export interface PatioScene {
  setMinutes: (minutes: number) => void;
  destroy: () => void;
}

/** Monta la escena y avisa con `onReady` cuando ya puede tapar la imagen fija. */
export async function createPatioScene(
  { stage, canvas, photo, neon }: PatioElements,
  textures: readonly string[],
  onReady: () => void
): Promise<PatioScene | null> {
  const gl = createContext(canvas);
  if (!gl) return null;
  const [patio, lamp] = await Promise.all([
    createProgram(gl, quad, patioFragment),
    createProgram(gl, lampVertex, lampFragment),
    loadTextures(gl, textures),
  ]);

  const lamps = createLamps();
  const drawLamps = createLampPass(gl, lamp, lamps);
  const tilt = trackTilt(stage);
  const lampData = new Float32Array(LAMPS.length * 4);
  const isWide = window.matchMedia(WIDE);
  let target = NIGHTFALL.to;
  let minutes = NIGHTFALL.from;
  let isFalling = true;
  let look = { x: 0, y: 0 };
  let isShown = false;

  const readLayout = () => {
    const ratio = canvas.width / canvas.clientWidth;
    const scale = photo.offsetWidth / PHOTO_WIDTH;
    const down = clamp(window.scrollY / (stage.clientHeight * 0.9));
    const shift = -down * stage.clientHeight * 0.34;
    const sign = neon.getBoundingClientRect();
    const wall = photo.getBoundingClientRect();
    return {
      scale,
      box: [
        photo.offsetLeft * ratio,
        (photo.offsetTop + shift) * ratio,
        photo.offsetWidth * ratio,
        photo.offsetHeight * ratio,
      ] as const,
      pixels: scale * ratio,
      neon: [
        (sign.left + sign.width / 2 - wall.left) / scale,
        (sign.top + sign.height / 2 - wall.top) / scale,
        1 - down,
      ] as const,
    };
  };

  const step = (dt: number, time: number) => {
    const before = look.x;
    const drift = Math.sin(time * 0.23) * 0.35;
    look = {
      x: approach(look.x, (tilt.x + drift) * LOOK.x, 3.2, dt),
      y: approach(look.y, (tilt.y + drift * 0.4) * LOOK.y, 3.2, dt),
    };
    if (isFalling) {
      minutes += ((NIGHTFALL.to - NIGHTFALL.from) / NIGHTFALL.seconds) * dt;
      isFalling = minutes < Math.min(target, NIGHTFALL.to);
    } else minutes = approach(minutes, target, Math.abs(target - minutes) > 90 ? 1.7 : 5, dt);
    lamps.drop = isWide.matches ? WIDE_DROP : 0;
    lamps.step(dt, time, ((look.x - before) / Math.max(dt, 0.001)) * 0.02, minutes);
    LAMPS.forEach(({ x, y, wall }, i) => {
      const state = lamps.states[i];
      if (state)
        lampData.set([x - Math.sin(state.angle) * y, y + lamps.drop, wall, state.lit], i * 4);
    });
  };

  const frame = (dt: number, time: number) => {
    const { scale, box, pixels, neon: sign } = readLayout();
    step(dt, time);
    const light = lightAt(minutes);
    const evening = 1 - light.sun;

    stage.style.setProperty('--look-x', (-look.x * scale).toFixed(2));
    stage.style.setProperty('--look-y', (-look.y * scale).toFixed(2));
    stage.style.setProperty('--evening', evening.toFixed(3));

    gl.viewport(0, 0, canvas.width, canvas.height);
    patio.use();
    PATIO_UNITS.forEach((name, unit) => {
      patio.int(name, unit);
    });
    patio.float('uBox', ...box);
    patio.float('uHeight', canvas.height);
    patio.float('uLook', look.x, look.y);
    patio.float('uTime', time);
    patio.float('uSun', light.sun);
    patio.float('uGold', light.gold);
    patio.float('uDusk', light.dusk);
    patio.float('uDrift', shadowDrift(minutes));
    patio.float('uNeon', sign[0], sign[1], NEON_REACH, sign[2] * evening);
    patio.vec4s('uLamps', lampData);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    lamp.use();
    lamp.float('uCanvas', canvas.width, canvas.height);
    lamp.float('uSun', light.sun);
    drawLamps({ x: box[0], y: box[1], scale: pixels, look }, minutes, time);

    if (!isShown) {
      isShown = true;
      onReady();
    }
  };

  const onTap = (event: MouseEvent) => {
    const box = photo.getBoundingClientRect();
    const scale = box.width / PHOTO_WIDTH;
    const x = (event.clientX - box.left) / scale;
    const y = (event.clientY - box.top) / scale;
    const isUnder = (item: (typeof LAMPS)[number]) =>
      Math.abs(item.x - look.x * item.depth - x) < item.width * 0.6 &&
      Math.abs(item.y + lamps.drop - look.y * item.depth - y) < item.width * item.ratio * 0.6;
    const hit = LAMPS.findIndex(isUnder);
    const tapped = LAMPS[hit];
    if (tapped) lamps.toggle(hit, x > tapped.x ? 1.6 : -1.6, target);
  };
  stage.addEventListener('click', onTap);

  const stopLoop = runLoop({ canvas, maxDpr: 2, frame });
  return {
    setMinutes: next => {
      target = next;
      lamps.release();
    },
    destroy: () => {
      stopLoop();
      tilt.stop();
      stage.removeEventListener('click', onTap);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
