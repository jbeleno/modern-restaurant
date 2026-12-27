import { runLoop } from '../../src/lib/webgl/loop';
import { installFakeFrames, isAnimating, runFrames } from '../support/fakeFrames';
import { installFakeObserver, setInView } from '../support/fakeObserver';

let canvas: HTMLCanvasElement;
const frame = vi.fn();

beforeEach(() => {
  installFakeFrames();
  installFakeObserver();
  frame.mockClear();
  canvas = document.createElement('canvas');
  Object.defineProperties(canvas, { clientWidth: { value: 400 }, clientHeight: { value: 800 } });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test('solo pinta mientras el lienzo se ve', () => {
  runLoop({ canvas, maxDpr: 2, frame });
  expect(isAnimating()).toBe(false);

  setInView(canvas, true);
  runFrames(3);
  expect(frame).toHaveBeenCalledTimes(3);

  setInView(canvas, false);
  runFrames(3);
  expect(frame).toHaveBeenCalledTimes(3);
});

test('se para con la pestaña escondida y al desmontar', () => {
  const stop = runLoop({ canvas, maxDpr: 2, frame });
  setInView(canvas, true);
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  document.dispatchEvent(new Event('visibilitychange'));
  expect(isAnimating()).toBe(false);

  hidden.mockReturnValue(false);
  document.dispatchEvent(new Event('visibilitychange'));
  expect(isAnimating()).toBe(true);
  stop();
  expect(isAnimating()).toBe(false);
});

test('si el equipo va lento baja la resolución, no los fotogramas', () => {
  runLoop({ canvas, maxDpr: 2, frame });
  setInView(canvas, true);
  runFrames(1);
  expect(canvas.width).toBe(400);
  runFrames(50, 16);
  expect(canvas.width).toBe(400);
  runFrames(100, 40);
  expect(canvas.width).toBeLessThan(400);
});

test('una pausa larga no da un salto', () => {
  runLoop({ canvas, maxDpr: 2, frame });
  setInView(canvas, true);
  runFrames(1);
  runFrames(1, 5000);
  expect(frame).toHaveBeenLastCalledWith(0.05, expect.any(Number));
});
