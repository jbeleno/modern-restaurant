float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

float fbm(vec2 p) {
  float sum = 0.0, amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += amp * noise(p);
    p = p * 2.03 + vec2(17.1, 9.2);
    amp *= 0.5;
  }
  return sum;
}

// Vaho que sube: `p` en unidades del plato (y hacia abajo), `lean` lo tumba el movimiento.
float steam(vec2 p, float time, float lean) {
  p.x += lean * (1.0 - p.y) * (1.0 - p.y);
  vec2 warp = vec2(fbm(p * 1.7 + vec2(0.0, time * 0.32)), fbm(p * 1.7 + vec2(5.2, time * 0.27)));
  float wisps = fbm(vec2(p.x * 2.6, p.y * 1.15) + warp * 1.35 + vec2(0.0, time * 0.5));
  return smoothstep(0.46, 0.86, wisps + 0.08);
}
