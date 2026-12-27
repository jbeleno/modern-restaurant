#version 300 es
precision highp float;

uniform sampler2D uLamp;
uniform int uKind;    // 0: cable, 1: farol, 2: resplandor, 3: bombilla
uniform float uLit;
uniform float uSun;
in vec2 vUv;
out vec4 color;

void main() {
  float evening = 1.0 - uSun;
  if (uKind == 0) {
    color = vec4(vec3(0.02 + 0.05 * uSun), 1.0) * 0.9;
  } else if (uKind == 1) {
    vec4 lamp = texture(uLamp, vUv);
    vec3 warm = lamp.rgb * lamp.rgb;
    float grey = dot(warm, vec3(0.35, 0.5, 0.15));
    vec3 off = mix(vec3(grey), warm, 0.55) * mix(vec3(0.035, 0.04, 0.06), vec3(0.62), uSun);
    vec3 on = warm * mix(vec3(1.22, 1.0, 0.86), vec3(1.0), uSun);
    color = vec4(sqrt(mix(off, on, uLit)) * lamp.a, lamp.a);
  } else {
    float d = length(vUv - 0.5) * 2.0;
    float core = uKind == 3 ? smoothstep(0.17, 0.10, d) : 0.0;
    float halo = pow(max(0.0, 1.0 - d), 2.6);
    vec3 tint = mix(vec3(1.0, 0.56, 0.20), vec3(1.0, 0.86, 0.62), core);
    float strength = (halo * (uKind == 3 ? 0.55 : 0.42) + core) * uLit * mix(1.0, 0.25, uSun);
    color = vec4(tint * strength, core * uLit);
  }
}
