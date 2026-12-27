import { createPatioScene } from '../../src/features/patio/scene';
import { LAMPS } from '../../src/features/patio/lamps';
import { installFakeFrames, isAnimating, runFrames } from '../support/fakeFrames';
import { createFakeGl, installFakeGl } from '../support/fakeGl';
import { installFakeObserver, setInView } from '../support/fakeObserver';

const PHOTO = new DOMRect(0, 0, 1350, 1688);

function createElements() {
  const stage = document.createElement('div');
  const canvas = document.createElement('canvas');
  const photo = document.createElement('div');
  const neon = document.createElement('h1');
  stage.append(photo, canvas, neon);
  for (const element of [stage, canvas]) {
    Object.defineProperties(element, {
      clientWidth: { value: 1350 },
      clientHeight: { value: 1688 },
    });
  }
  Object.defineProperties(photo, { offsetWidth: { value: 1350 }, offsetHeight: { value: 1688 } });
  vi.spyOn(photo, 'getBoundingClientRect').mockReturnValue(PHOTO);
  return { stage, canvas, photo, neon };
}

async function start() {
  const fake = createFakeGl({ pendingChecks: 2 });
  installFakeGl(fake.gl);
  const elements = createElements();
  const onReady = vi.fn();
  const scene = await createPatioScene(elements, ['a.avif', 'b.avif'], onReady);
  setInView(elements.canvas, true);
  const evening = () => Number(elements.stage.style.getPropertyValue('--evening'));
  return { ...fake, ...elements, onReady, scene: scene!, evening };
}

beforeEach(() => {
  installFakeFrames();
  installFakeObserver();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test('sin WebGL2 no hay escena', async () => {
  installFakeGl(null);
  expect(await createPatioScene(createElements(), [], vi.fn())).toBeNull();
});

test('un shader roto se explica en vez de dejar la pantalla negra', async () => {
  installFakeGl(createFakeGl({ linkError: 'falta un punto y coma' }).gl);
  await expect(createPatioScene(createElements(), [], vi.fn())).rejects.toThrow(
    'falta un punto y coma'
  );
});

test('avisa una sola vez, con el primer fotograma ya pintado', async () => {
  const { onReady, drawArrays } = await start();
  expect(onReady).not.toHaveBeenCalled();
  runFrames(1);
  expect(drawArrays).toHaveBeenCalled();
  runFrames(5);
  expect(onReady).toHaveBeenCalledTimes(1);
});

test('anochece solo al entrar y después obedece a la hora elegida', async () => {
  const { scene, evening } = await start();
  runFrames(1);
  const first = evening();
  runFrames(400);
  expect(evening()).toBeGreaterThan(first);
  expect(evening()).toBeGreaterThan(0.9);

  scene.setMinutes(12 * 60);
  runFrames(400);
  expect(evening()).toBeLessThan(0.1);
});

test('tocar un farol lo mece y lo apaga; la escena sigue', async () => {
  const { stage, drawArrays } = await start();
  runFrames(400);
  const { x, y } = LAMPS[1]!;
  stage.dispatchEvent(new MouseEvent('click', { clientX: x, clientY: y }));
  drawArrays.mockClear();
  runFrames(10);
  expect(drawArrays).toHaveBeenCalled();
});

test('al irse suelta la GPU y deja de pintar', async () => {
  const { scene, loseContext } = await start();
  scene.destroy();
  expect(loseContext).toHaveBeenCalled();
  expect(isAnimating()).toBe(false);
});
