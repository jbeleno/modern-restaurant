import { act, renderHook } from '@testing-library/react';
import { useScrollingUp } from '../../src/lib/useScrollingUp';

const scrollTo = (y: number) => {
  act(() => {
    window.scrollY = y;
    window.dispatchEvent(new Event('scroll'));
  });
};
const send = (name: string) => {
  act(() => {
    window.dispatchEvent(new Event(name));
  });
};

afterEach(() => {
  window.scrollY = 0;
  document.body.innerHTML = '';
});

test('sube y baja con la página, sin contar los temblores', () => {
  const { result } = renderHook(useScrollingUp);
  scrollTo(500);
  expect(result.current).toBe(false);
  scrollTo(495);
  expect(result.current).toBe(false);
  scrollTo(400);
  expect(result.current).toBe(true);
});

test('saltar a un enlace de la página no cuenta como subir, hasta que la persona vuelve a moverla', () => {
  document.body.innerHTML = '<a href="#carta">Carta</a>';
  const { result } = renderHook(useScrollingUp);
  scrollTo(900);
  scrollTo(800);
  expect(result.current).toBe(true);

  act(() => {
    document.querySelector('a')?.click();
  });
  scrollTo(100);
  expect(result.current).toBe(false);

  send('touchmove');
  scrollTo(50);
  expect(result.current).toBe(true);
});
