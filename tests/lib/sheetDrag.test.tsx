import { fireEvent, render, screen } from '@testing-library/react';
import { Sheet } from '../../src/ui/Sheet';

const HEIGHT = 400;
let landing: string | undefined;

beforeEach(() => {
  landing = undefined;
  vi.stubGlobal(
    'DOMMatrix',
    class {
      m42 = 0;
    }
  );
  Element.prototype.setPointerCapture = vi.fn();
  Element.prototype.getAnimations = () => [];
  Element.prototype.animate = frames => {
    landing = String((frames as Keyframe[])[1]!.transform);
    return Object.assign(new EventTarget(), { cancel: vi.fn() }) as unknown as Animation;
  };
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(HEIGHT);
  render(
    <Sheet isOpen onClose={vi.fn()} title="La cuenta">
      Contenido
    </Sheet>
  );
});

afterEach(() => {
  vi.restoreAllMocks();
});

/** Baja el dedo de punto en punto; cada uno es `[posición, milisegundo]`. */
function drag(points: readonly (readonly [number, number])[], releasedAt: number, type = 'touch') {
  const target = screen.getByRole('heading', { name: 'La cuenta' });
  const send = (name: string, clientY: number, time: number) => {
    const event = new MouseEvent(name, { bubbles: true, clientY });
    Object.defineProperties(event, {
      pointerId: { value: 1 },
      pointerType: { value: type },
      timeStamp: { value: time },
    });
    fireEvent(target, event);
  };
  send('pointerdown', 0, 0);
  for (const [y, time] of points) send('pointermove', y, time);
  send('pointerup', points.at(-1)![0], releasedAt);
}

test('un tirón corto y rápido la cierra por la inercia', () => {
  drag(
    [
      [20, 10],
      [60, 20],
      [100, 30],
    ],
    35
  );
  expect(landing).toBe(`translateY(${HEIGHT}px)`);
});

test('el mismo recorrido, parando antes de soltar, la devuelve a su sitio', () => {
  drag(
    [
      [20, 10],
      [60, 20],
      [100, 30],
    ],
    500
  );
  expect(landing).toBe('translateY(0px)');
});

test('pasada la mitad se cierra aunque se suelte despacio', () => {
  drag(
    [
      [120, 300],
      [260, 600],
    ],
    1000
  );
  expect(landing).toBe(`translateY(${HEIGHT}px)`);
});

test('con el ratón no se arrastra', () => {
  drag([[200, 100]], 110, 'mouse');
  expect(landing).toBeUndefined();
});
