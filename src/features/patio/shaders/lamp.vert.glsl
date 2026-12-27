#version 300 es
// Un rectángulo colgado de un punto: gira alrededor del gancho, como un farol.
uniform vec2 uCanvas;
uniform vec2 uHook;
uniform vec2 uSize;
uniform float uDrop;
uniform float uAngle;
out vec2 vUv;

void main() {
  vUv = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec2 local = vec2((vUv.x - 0.5) * uSize.x, uDrop + (vUv.y - 0.5) * uSize.y);
  float c = cos(uAngle), s = sin(uAngle);
  vec2 pixel = uHook + vec2(local.x * c - local.y * s, local.x * s + local.y * c);
  gl_Position = vec4(pixel / uCanvas * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
}
