import { approach, trackTilt } from '../../src/lib/motion';

afterEach(() => {
  vi.restoreAllMocks();
});

function send(name: string, values: object) {
  window.dispatchEvent(Object.assign(new Event(name), values));
}

test('acercarse da lo mismo en un paso que en dos medios', () => {
  const once = approach(0, 10, 3, 0.2);
  const twice = approach(approach(0, 10, 3, 0.1), 10, 3, 0.1);
  expect(twice).toBeCloseTo(once);
});

describe('trackTilt', () => {
  const target = document.createElement('div');
  beforeEach(() => {
    vi.spyOn(target, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 200, 100));
  });

  it('sigue al ratón y no al dedo', () => {
    const tilt = trackTilt(target);
    send('pointermove', { pointerType: 'touch', clientX: 200, clientY: 100 });
    expect(tilt).toMatchObject({ x: 0, y: 0 });
    send('pointermove', { pointerType: 'mouse', clientX: 150, clientY: 0 });
    expect(tilt).toMatchObject({ x: 0.5, y: -1 });
    tilt.stop();
    send('pointermove', { pointerType: 'mouse', clientX: 0, clientY: 0 });
    expect(tilt.x).toBe(0.5);
  });

  it('en el móvil cuenta la inclinación desde como se sujetaba', () => {
    const tilt = trackTilt(target);
    send('deviceorientation', { beta: null, gamma: null });
    send('deviceorientation', { beta: 40, gamma: 5 });
    expect(tilt).toMatchObject({ x: 0, y: 0 });
    send('deviceorientation', { beta: 40, gamma: 16 });
    expect(tilt.x).toBeCloseTo(0.5);
    tilt.stop();
  });
});
