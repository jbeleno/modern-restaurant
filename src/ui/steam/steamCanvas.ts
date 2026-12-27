import { createContext, createProgram } from '../../lib/webgl/gl';
import { runLoop } from '../../lib/webgl/loop';
import quad from '../../lib/webgl/quad.vert.glsl?raw';
import noise from './steam.glsl?raw';

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform float uTime;
uniform float uStrength;
out vec4 color;
${noise}
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  vec2 p = vec2((uv.x - 0.5) * uSize.x / uSize.y, 1.0 - uv.y);
  float plume = smoothstep(0.62, 0.1, abs(p.x) + (0.5 - uv.y) * 0.12);
  float fade = smoothstep(0.0, 0.22, uv.y) * smoothstep(1.0, 0.35, uv.y);
  float sides = smoothstep(0.5, 0.3, abs(uv.x - 0.5));
  float amount = steam(p * 2.1, uTime, 0.0) * plume * fade * sides * uStrength;
  color = vec4(vec3(1.0, 0.93, 0.84) * amount, amount * 0.5);
}`;

/** Vaho sobre un plato. Devuelve cómo pararlo. */
export async function startSteam(canvas: HTMLCanvasElement, strength: number): Promise<() => void> {
  const gl = createContext(canvas);
  if (!gl) return () => undefined;
  const program = await createProgram(gl, quad, FRAGMENT);
  return runLoop({
    canvas,
    maxDpr: 0.75,
    frame: (_, time) => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      program.use();
      program.float('uSize', canvas.width, canvas.height);
      program.float('uTime', time);
      program.float('uStrength', strength);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  });
}
