export type Gl = WebGL2RenderingContext;

export interface Program {
  use: () => void;
  float: (name: string, ...values: number[]) => void;
  vec4s: (name: string, values: Float32Array) => void;
  int: (name: string, value: number) => void;
}

/** `null` si no hay WebGL2 con GPU: por software el efecto iría a tirones y se queda la imagen fija. */
export const createContext = (canvas: HTMLCanvasElement): Gl | null =>
  canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: true,
  });

function compile(gl: Gl, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('WebGL no ha creado el shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

/** Preguntar por el resultado bloquea la página hasta que acaba, y la primera visita aún no tiene nada compilado. */
async function untilLinked(gl: Gl, program: WebGLProgram) {
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const isPending = () =>
    parallel !== null &&
    !gl.isContextLost() &&
    !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR);
  while (isPending()) await new Promise(resolve => window.setTimeout(resolve, 16));
}

export async function createProgram(gl: Gl, vertex: string, fragment: string): Promise<Program> {
  const program = gl.createProgram();
  const shaders = [
    compile(gl, gl.VERTEX_SHADER, vertex),
    compile(gl, gl.FRAGMENT_SHADER, fragment),
  ];
  shaders.forEach(shader => {
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  await untilLinked(gl, program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
    const logs = [gl.getProgramInfoLog(program), ...shaders.map(it => gl.getShaderInfoLog(it))];
    throw new Error(logs.filter(Boolean).join('\n'));
  }
  const locations = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string) => {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
    return locations.get(name) ?? null;
  };
  return {
    use: () => {
      gl.useProgram(program);
    },
    float: (name, ...values) => {
      const [x = 0, y = 0, z = 0, w = 0] = values;
      if (values.length === 1) gl.uniform1f(at(name), x);
      else if (values.length === 2) gl.uniform2f(at(name), x, y);
      else if (values.length === 3) gl.uniform3f(at(name), x, y, z);
      else gl.uniform4f(at(name), x, y, z, w);
    },
    vec4s: (name, values) => {
      gl.uniform4fv(at(name), values);
    },
    int: (name, value) => {
      gl.uniform1i(at(name), value);
    },
  };
}

async function fetchBitmap(url: string): Promise<ImageBitmap> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`No se pudo cargar ${url}`);
  return createImageBitmap(await response.blob(), {
    premultiplyAlpha: 'none',
    colorSpaceConversion: 'none',
  });
}

function setSampling(gl: Gl) {
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
}

/** Una imagen en una unidad de textura. */
async function loadTexture(gl: Gl, unit: number, url: string) {
  const bitmap = await fetchBitmap(url);
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
  setSampling(gl);
  bitmap.close();
}

/** Carga las imágenes a la vez y deja la enésima en la unidad de textura enésima. */
export const loadTextures = (gl: Gl, urls: readonly string[]) =>
  Promise.all(urls.map((url, unit) => loadTexture(gl, unit, url)));
