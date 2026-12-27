import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { installFakeFrames, isAnimating, runFrames } from '../support/fakeFrames';
import { createFakeGl, installFakeGl } from '../support/fakeGl';
import { installFakeObserver, setInView } from '../support/fakeObserver';
import { renderApp, resetBrowser } from './renderApp';

const cover = () => screen.getByRole('region', { name: 'Falta usted' });
const see = (target: Element, isSeen: boolean) => {
  act(() => {
    setInView(target, isSeen);
  });
};
const preferStill = () => {
  vi.stubGlobal('matchMedia', (media: string) =>
    Object.assign(new EventTarget(), { matches: media.includes('reduced-motion'), media })
  );
};

beforeEach(installFakeObserver);
afterEach(() => {
  resetBrowser();
  vi.unstubAllGlobals();
  document.documentElement.removeAttribute('data-header');
});

test('con GPU la portada cobra vida', async () => {
  installFakeGl(createFakeGl().gl);
  await renderApp();
  const canvas = cover().querySelector('canvas')!;
  await waitFor(() => {
    see(canvas, true);
    expect(cover().querySelector('.alive')).not.toBeNull();
  });
});

test('sin GPU la hora se cuenta con fotos', async () => {
  installFakeGl(null);
  await renderApp();
  await waitFor(() => {
    expect(cover().querySelectorAll('img').length).toBeGreaterThan(2);
  });
  const stage = cover().querySelector<HTMLElement>('.stage')!;
  fireEvent.change(within(cover()).getByRole('slider'), { target: { value: 720 } });
  expect(Number(stage.style.getPropertyValue('--evening'))).toBeLessThan(0.1);
});

test('con movimiento reducido no se carga la escena ni se mueve nada', async () => {
  const getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext');
  preferStill();
  await renderApp();
  for (const canvas of document.querySelectorAll('canvas')) see(canvas, true);
  const strip = screen.getByRole('region', { name: 'Fotos del lugar' });
  strip.scrollLeft = 300;
  fireEvent.scroll(strip);
  expect(getContext).not.toHaveBeenCalled();
  expect(strip.style.getPropertyValue('--sway')).toBe('');
});

test('el vaho del plato arranca al acercarse y pinta', async () => {
  const { gl, drawArrays } = createFakeGl();
  installFakeGl(gl);
  await renderApp();
  const canvas = screen.getByRole('region', { name: 'La carta' }).querySelector('canvas')!;
  see(canvas, true);
  await waitFor(
    () => {
      see(canvas, true);
      expect(drawArrays).toHaveBeenCalled();
    },
    { timeout: 3000 }
  );
});

test('arrastrar la portada de lado cambia la hora; en vertical, no', async () => {
  await renderApp();
  const stage = cover().querySelector<HTMLElement>('.stage')!;
  Object.defineProperty(stage, 'clientWidth', { value: 400 });
  const dial = within(cover()).getByRole('slider');
  const before = Number((dial as HTMLInputElement).value);
  const drag = (clientX: number, clientY: number) => {
    fireEvent(stage, new MouseEvent('pointerdown', { bubbles: true, clientX: 200, clientY: 300 }));
    fireEvent(window, new MouseEvent('pointermove', { clientX, clientY }));
    fireEvent(window, new MouseEvent('pointerup'));
  };
  drag(203, 100);
  expect(dial).toHaveValue(String(before));
  drag(160, 300);
  expect(Number((dial as HTMLInputElement).value)).toBeLessThan(before);
});

test('los faroles se mecen al recorrer el lugar y se paran solos', async () => {
  installFakeFrames();
  await renderApp();
  const strip = screen.getByRole('region', { name: 'Fotos del lugar' });
  Object.defineProperty(strip, 'clientWidth', { value: 400 });
  strip.scrollLeft = 200;
  fireEvent.scroll(strip);
  runFrames(5);
  const angle = () => parseFloat(strip.style.getPropertyValue('--sway'));
  expect(Math.abs(angle())).toBeGreaterThan(0.5);
  runFrames(1200);
  expect(angle()).toBe(0);
  expect(isAnimating()).toBe(false);
});

test('las flechas pasan las fotos del lugar', async () => {
  const { user } = await renderApp();
  const strip = screen.getByRole('region', { name: 'Fotos del lugar' });
  Object.defineProperty(strip, 'clientWidth', { value: 1000 });
  const scrollBy = vi.fn();
  strip.scrollBy = scrollBy;
  await user.click(screen.getByRole('button', { name: 'Fotos siguientes' }));
  expect(scrollBy).toHaveBeenLastCalledWith({ left: 700 });
  await user.click(screen.getByRole('button', { name: 'Fotos anteriores' }));
  expect(scrollBy).toHaveBeenLastCalledWith({ left: -700 });
});

test('la barra de abajo se aparta si ya se ve otro botón de reservar', async () => {
  const { container } = await renderApp();
  const bar = container.querySelector('.bar')!;
  const [first] = container.querySelectorAll('[data-cta]');
  const form = document.getElementById('reservar')!;
  expect(bar).toHaveAttribute('inert');

  see(first!, false);
  see(form, false);
  expect(bar).not.toHaveAttribute('inert');
  see(form, true);
  expect(bar).toHaveAttribute('inert');
});

test('la cabecera sale al dejar la portada y, en el móvil, solo al subir', async () => {
  const { container } = await renderApp();
  see(container.querySelector('[data-cover]')!, false);
  expect(document.documentElement).toHaveAttribute('data-header', 'down');

  const scrollTo = (y: number) => {
    Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
    fireEvent.scroll(window);
  };
  scrollTo(900);
  scrollTo(895);
  expect(document.documentElement).toHaveAttribute('data-header', 'down');
  scrollTo(700);
  expect(document.documentElement).toHaveAttribute('data-header', 'up');
  scrollTo(0);
  see(container.querySelector('[data-cover]')!, true);
  expect(document.documentElement).not.toHaveAttribute('data-header');
});

test('el índice de la carta marca la sección que se está leyendo', async () => {
  await renderApp();
  see(document.getElementById('especialidades')!, true);
  expect(screen.getByRole('link', { name: 'Huilenses' })).toHaveAttribute('aria-current', 'true');
  see(document.getElementById('especialidades')!, false);
  expect(screen.getByRole('link', { name: 'Huilenses' })).not.toHaveAttribute('aria-current');
});
