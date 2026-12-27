interface FakeGlOptions {
  /** Lo que diría el compilador si el shader estuviera mal. */
  linkError?: string;
  /** Veces que el enlazado en segundo plano responde «todavía no». */
  pendingChecks?: number;
}

const COMPLETION_STATUS_KHR = 0x91b1;
const LINK_STATUS = 0x8b82;

/** Un WebGL2 que apunta lo que se le pide y no pinta nada. */
export function createFakeGl({ linkError, pendingChecks = 0 }: FakeGlOptions = {}) {
  let checks = pendingChecks;
  const loseContext = vi.fn();
  const drawArrays = vi.fn();
  const known: Record<string, unknown> = {
    LINK_STATUS,
    drawArrays,
    isContextLost: () => false,
    getExtension: (name: string) =>
      name === 'WEBGL_lose_context' ? { loseContext } : { COMPLETION_STATUS_KHR },
    getProgramParameter: (_: unknown, status: number) =>
      status === COMPLETION_STATUS_KHR ? checks-- <= 0 : linkError === undefined,
    getProgramInfoLog: () => linkError ?? '',
    getShaderInfoLog: () => '',
  };
  const gl = new Proxy(known, {
    get: (target, name: string) =>
      (target[name] ??= /^[A-Z0-9_]+$/.test(name) ? name.length : vi.fn(() => ({}))),
  }) as unknown as WebGL2RenderingContext;
  return { gl, drawArrays, loseContext };
}

export function installFakeGl(gl: WebGL2RenderingContext | null) {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(gl);
  vi.stubGlobal('fetch', () => Promise.resolve(new Response('')));
  vi.stubGlobal('createImageBitmap', () => Promise.resolve({ close: vi.fn() }));
}
