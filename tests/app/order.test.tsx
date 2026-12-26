import { screen, waitFor, within } from '@testing-library/react';
import { renderApp, resetBrowser } from './renderApp';

afterEach(resetBrowser);

const add = (dish: string) => screen.getByRole('button', { name: `Añadir a mi mesa: ${dish}` });
const sheet = () => within(screen.getByRole('dialog', { name: 'Mi mesa' }));
const openSheet = () => screen.getAllByRole('button', { name: /^Mi mesa/ })[0]!;
const amountOf = (term: string) =>
  sheet().getByText(term).nextElementSibling?.textContent.replace('\u00a0', ' ');

test('suma los platos y reparte la cuenta por persona', async () => {
  const { user } = await renderApp();
  await user.click(add('Sancocho de Gallina'));
  await user.click(screen.getByRole('button', { name: 'Añadir uno: Sancocho de Gallina' }));
  await user.click(add('Jugo de Lulo'));
  await user.click(openSheet());

  expect(amountOf('Total')).toBe('$ 40.000');
  expect(amountOf('Por persona')).toBe('$ 20.000');
  expect(sheet().getByRole('link', { name: 'Reservar mesa para 2' })).toHaveAttribute(
    'href',
    '#reservar'
  );
});

test('la propina va sin marcar y se suma solo si se pide', async () => {
  const { user } = await renderApp();
  await user.click(add('Lechón Asado'));
  await user.click(openSheet());

  const tip = sheet().getByRole('checkbox', { name: /propina voluntaria del 10 %/ });
  expect(tip).not.toBeChecked();
  await user.click(tip);
  expect(amountOf('Propina')).toBe('$ 2.500');
  expect(amountOf('Total')).toBe('$ 27.500');
});

test('quitar el último plato vacía la mesa y conserva las personas', async () => {
  const { user } = await renderApp();
  await user.click(add('Lechón Asado'));
  await user.click(openSheet());
  await user.click(sheet().getByRole('button', { name: 'Añadir uno: personas' }));
  await user.click(sheet().getByRole('button', { name: 'Vaciar' }));

  expect(sheet().getByRole('link', { name: 'Ver la carta' })).toBeInTheDocument();
  expect(screen.getByRole('radio', { name: '3' })).toBeChecked();
});

test('la hoja se cierra con su botón y al tocar fuera', async () => {
  const { user } = await renderApp();
  await user.click(add('Lechón Asado'));
  const dialog = document.querySelector('dialog')!;

  await user.click(openSheet());
  expect(dialog.open).toBe(true);
  await user.click(screen.getByRole('button', { name: 'Cerrar' }));
  expect(dialog.open).toBe(false);

  await user.click(openSheet());
  await user.click(dialog);
  expect(dialog.open).toBe(false);
});

test('el foco no se pierde al añadir el primero ni al quitar el último', async () => {
  const { user } = await renderApp();
  add('Lechón Asado').focus();
  await user.keyboard('{Enter}');
  await waitFor(() => {
    expect(screen.getByRole('button', { name: 'Añadir uno: Lechón Asado' })).toHaveFocus();
  });

  screen.getByRole('button', { name: 'Quitar uno: Lechón Asado' }).focus();
  await user.keyboard('{Enter}');
  await waitFor(() => {
    expect(add('Lechón Asado')).toHaveFocus();
  });
});

test('el foco sigue en la hoja al quitar un plato y al vaciarla', async () => {
  const { user } = await renderApp();
  await user.click(add('Lechón Asado'));
  await user.click(add('Jugo de Lulo'));
  await user.click(openSheet());

  await user.click(sheet().getByRole('button', { name: 'Quitar uno: Jugo de Lulo' }));
  await waitFor(() => {
    expect(document.activeElement?.closest('dialog')).not.toBeNull();
  });
  await user.click(sheet().getByRole('button', { name: 'Vaciar' }));
  await waitFor(() => {
    expect(document.activeElement?.closest('dialog')).not.toBeNull();
  });
});
