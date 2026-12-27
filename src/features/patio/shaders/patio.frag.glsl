#version 300 es
precision highp float;

uniform sampler2D uPatio;     // el patio sin la escultura
uniform sampler2D uPatioMap;  // r: cercanía, g: hojas, b: rendijas entre las lamas
uniform sampler2D uFace;      // la escultura sin sombras, con alfa
uniform sampler2D uFaceMap;   // rg: normal, b: sol que le daba (raíz)
uniform sampler2D uFaceDepth;
uniform sampler2D uInside;    // el salón encendido, detrás de las lamas

uniform vec4 uBox;            // la foto dentro del lienzo: x, y, ancho, alto
uniform float uHeight;
uniform vec2 uLook;           // hacia dónde se mira, en píxeles de la foto
uniform float uTime;
uniform float uSun;
uniform float uGold;
uniform float uDusk;
uniform float uDrift;         // cuánto se han corrido las sombras con la hora
uniform vec4 uLamps[4];       // x, y, distancia al muro, encendido
uniform vec4 uNeon;           // el letrero, igual

out vec4 color;

const vec2 PHOTO = vec2(1350.0, 1687.0);
const vec4 FACE = vec4(440.0, 285.0, 480.0, 1005.0);
const vec3 LAMP = vec3(1.0, 0.62, 0.30);
const vec3 NEON = vec3(1.0, 0.36, 0.12);

float wave(vec2 p, float t) {
  return sin(p.x * 0.021 + t * 1.3) * 0.6 + sin(p.y * 0.017 - t * 0.9 + p.x * 0.008) * 0.4;
}

float reach(vec4 lamp, vec2 p, vec3 normal, float wrap) {
  vec3 toLamp = vec3(lamp.xy - p, lamp.z);
  float facing = clamp((dot(normal, normalize(toLamp)) + wrap) / (1.0 + wrap), 0.0, 1.0);
  return lamp.w * facing / (0.30 + dot(toLamp, toLamp) / 62000.0);
}

vec3 lampLight(vec2 p, vec3 normal, float wrap, float neon) {
  vec3 sum = NEON * reach(uNeon, p, normal, wrap) * neon;
  for (int i = 0; i < 4; i++) sum += LAMP * reach(uLamps[i], p, normal, wrap);
  return sum;
}

void main() {
  vec2 pixel = vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y);
  vec2 p = (pixel - uBox.xy) / uBox.zw * PHOTO;
  float gust = 0.6 + 0.4 * sin(uTime * 0.31);

  // Patio: lo cercano (los arcos) se mueve más que el muro.
  vec2 q = p;
  for (int i = 0; i < 2; i++) {
    q = p + uLook * (texture(uPatioMap, q / PHOTO).r * 2.3 - 0.35);
  }
  float leaves = texture(uPatioMap, q / PHOTO).g;
  q += vec2(wave(q, uTime), wave(q.yx + 40.0, uTime * 0.8)) * leaves * 4.5 * gust;
  vec2 uv = q / PHOTO;
  vec3 photo = texture(uPatio, uv).rgb;
  vec3 map = texture(uPatioMap, uv).rgb;
  photo *= photo;

  float low = dot(textureLod(uPatio, uv, 5.0).rgb, vec3(0.33));
  low *= low;
  vec3 paint = photo * 0.30 / (0.075 + low * 0.95);

  vec3 sunTint = mix(vec3(1.0), vec3(1.25, 0.80, 0.42), uGold);
  vec3 ambient = mix(vec3(0.030, 0.036, 0.060), vec3(0.15, 0.20, 0.38), uDusk);
  float evening = 1.0 - uSun;

  // De noche no queda azul de cielo en el filo de las hojas.
  float high = smoothstep(0.40, 0.30, uv.y);
  paint.b = mix(paint.b, min(paint.b, min(paint.r, paint.g) * 0.8), high);

  vec3 wall = photo * sunTint * uSun
            + paint * evening * (ambient + lampLight(q, vec3(0.0, -0.1, 0.99), 0.4, 0.8) * 0.30);

  // Cielo: solo lo azul de la parte de arriba.
  vec3 around = textureLod(uPatio, uv, 2.2).rgb;
  float blue = max(photo.b - photo.r, around.b * around.b - around.r * around.r);
  vec3 wide = textureLod(uPatio, uv, 3.6).rgb;
  float open = smoothstep(-0.01, 0.07, wide.b * wide.b - wide.r * wide.r) * smoothstep(0.36, 0.28, uv.y);
  wall *= 1.0 - 0.94 * open * evening;
  float sky = smoothstep(0.02, 0.09, blue) * smoothstep(0.36, 0.30, uv.y);
  vec3 goldSky = mix(vec3(0.92, 0.42, 0.16), vec3(0.36, 0.30, 0.46), smoothstep(0.32, 0.0, uv.y));
  vec3 lateSky = mix(vec3(0.0022, 0.0020, 0.0036), mix(vec3(0.34, 0.16, 0.24), vec3(0.05, 0.08, 0.24), smoothstep(0.30, 0.02, uv.y)), uDusk);
  wall = mix(wall, mix(lateSky, mix(photo, goldSky, uGold), uSun), sky);

  // El salón encendido se ve entre las lamas y se desplaza por detrás de ellas.
  float lit = max(uLamps[0].w, uLamps[1].w);
  vec2 inside = (q - uLook * 1.6 - vec2(255.0, 575.0)) / vec2(1290.0, 513.0);
  vec3 glow = texture(uInside, inside).rgb;
  glow *= glow;
  wall += glow * map.b * lit * evening * 1.7;

  // Escultura: el pie no se mueve; la cara gira un poco sobre él.
  float lift = smoothstep(1270.0, 820.0, p.y);
  vec2 f = p + uLook * 0.55 * lift;
  float relief = texture(uFaceDepth, (f - FACE.xy) / FACE.zw).r;
  f += uLook * (relief - 0.45) * 1.1 * lift;
  vec2 fuv = (f - FACE.xy) / FACE.zw;
  vec4 face = texture(uFace, fuv);
  face.a *= step(0.0, fuv.x) * step(fuv.x, 1.0) * step(0.0, fuv.y) * smoothstep(1.0, 0.94, fuv.y);

  vec3 stone = face.rgb * face.rgb;
  vec3 faceMap = texture(uFaceMap, fuv).rgb;
  vec2 slope = (faceMap.rg - 0.5) * 2.0;
  vec3 normal = normalize(vec3(slope * 1.7, sqrt(max(0.05, 1.0 - dot(slope, slope))) * 0.62));
  // Lo hundido (cuencas, aletas, comisuras) recibe menos luz de farol.
  float around3 = textureLod(uFaceDepth, fuv, 3.0).r;
  float cavity = 1.0 - clamp((around3 - texture(uFaceDepth, fuv).r) * 5.0, 0.0, 0.75);

  // Las sombras reales de las hojas, empujadas por el viento.
  float canopy = smoothstep(0.42, 0.26, fuv.y);
  vec2 sway = vec2(wave(f, uTime * 1.1), wave(f.yx, uTime)) * vec2(6.5, 3.5) * canopy * gust;
  sway += vec2(uDrift, uDrift * -0.35) * canopy;
  float sun = texture(uFaceMap, fuv + sway / FACE.zw).b;
  sun = sun * sun * 4.5;
  vec3 faceLight = sun * sun * sunTint * uSun * 1.02
                 + evening * (ambient * vec3(0.9, 1.0, 1.2) * (0.9 - 0.6 * slope.y)
                 + lampLight(f, normal, -0.12, 0.35) * vec3(1.04, 1.0, 0.98) * cavity * 2.0);
  vec3 lined = stone * faceLight * mix(1.0, 1.35, evening);

  // Sombra de la escultura en el muro.
  float shade = texture(uFace, fuv + vec2(-0.05, -0.018)).a * step(fuv.y, 0.8) * step(0.05, fuv.x);
  wall *= 1.0 - 0.35 * shade * evening * step(0.0, fuv.y);

  vec3 scene = mix(wall, lined, face.a);
  scene = scene / (1.0 + max(scene - 0.75, 0.0) * 0.6);
  scene = sqrt(max(scene, 0.0));
  scene += (fract(sin(dot(pixel + fract(uTime) * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.022;
  color = vec4(scene, 1.0);
}
