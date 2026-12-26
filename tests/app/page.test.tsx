import { render, screen, within } from '@testing-library/react';
import { menu } from '../../src/content/menu';
import { Sample } from '../../src/ui/Sample';
import { renderApp, resetBrowser } from './renderApp';

afterEach(resetBrowser);

test('enseña la carta entera con su precio', async () => {
  await renderApp();
  const dishes = menu.flatMap(section => section.dishes);
  for (const dish of dishes) {
    expect(screen.getByRole('heading', { name: dish.name, level: 4 })).toBeInTheDocument();
  }
  expect(screen.getByText('$ 18.000')).toBeInTheDocument();
});

test.each([
  ['2026-12-26T18:00:00Z', /^Abierto ahora, hasta las 10:00/],
  ['2026-12-26T13:00:00Z', /^Cerrado\. Abrimos hoy a las 11:00/],
  ['2026-12-27T04:00:00Z', /^Cerrado\. Abrimos mañana a las 12:00/],
])('a las %s dice si está abierto a la hora de Neiva', async (now, message) => {
  await renderApp(now);
  expect(within(screen.getByRole('main')).getByText(message)).toBeInTheDocument();
});

test('cada enlace interno tiene destino', async () => {
  const { container } = await renderApp();
  const links = [...container.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
  expect(links.length).toBeGreaterThan(5);
  for (const link of links) {
    expect(container.querySelector(link.getAttribute('href')!)).not.toBeNull();
  }
});

test('un dato de ejemplo se etiqueta y no se enlaza; uno real sí', () => {
  const { rerender } = render(
    <Sample contact={{ value: '+57 300 123 4567', sample: true }} scheme="tel:" />
  );
  expect(screen.getByText('dato de ejemplo')).toBeInTheDocument();
  expect(screen.queryByRole('link')).not.toBeInTheDocument();

  rerender(<Sample contact={{ value: '+57 300 123 4567', sample: false }} scheme="tel:" />);
  expect(screen.getByRole('link')).toHaveAttribute('href', 'tel:+573001234567');
});
