import { screen, waitFor, within } from '@testing-library/react';
import { renderApp, resetBrowser } from './renderApp';

afterEach(resetBrowser);

const booking = () => within(screen.getByRole('region', { name: /mesa/i }));
type User = Awaited<ReturnType<typeof renderApp>>['user'];

async function book(user: User) {
  await user.click(booking().getByRole('radio', { name: '4' }));
  await user.click(booking().getByRole('radio', { name: /^Jueves\s*31/ }));
  await user.click(booking().getByRole('radio', { name: /^8:00/ }));
  await user.type(booking().getByLabelText('¿A nombre de quién?'), 'Ana Ruiz');
  await user.click(booking().getByRole('button', { name: 'Guardar mesa' }));
}

test('guarda la mesa en cuatro respuestas y lleva el foco al comprobante', async () => {
  const { user } = await renderApp();
  await book(user);

  const title = screen.getByRole('heading', { name: 'Mesa guardada' });
  expect(title).toHaveFocus();
  expect(booking().getByText('jueves, 31 de diciembre')).toBeInTheDocument();
  expect(booking().getByText('4 personas, a nombre de Ana Ruiz')).toBeInTheDocument();
  expect(booking().getByText(/el restaurante no la recibe/)).toBeInTheDocument();
});

test('hoy solo ofrece horas que todavía no han pasado', async () => {
  await renderApp();
  expect(booking().queryByRole('radio', { name: /^1:00/ })).not.toBeInTheDocument();
  expect(booking().getByRole('radio', { name: /^2:00/ })).toBeInTheDocument();
});

test('sin hora ni nombre no guarda, lo explica y lleva el foco a la primera falta', async () => {
  const { user } = await renderApp();
  await user.click(booking().getByRole('button', { name: 'Guardar mesa' }));

  expect(booking().getByText('Elige una hora.')).toBeInTheDocument();
  expect(booking().getByText(/Escribe un nombre/)).toBeInTheDocument();
  await waitFor(() => {
    expect(booking().getByRole('radio', { name: /^2:00/ })).toHaveFocus();
  });
});

test('cancelar borra la reserva y se puede deshacer', async () => {
  const { user } = await renderApp();
  await book(user);

  await user.click(booking().getByRole('button', { name: 'Cancelar' }));
  expect(booking().getByRole('status')).toHaveTextContent('Reserva cancelada.');
  expect(booking().getByRole('button', { name: 'Guardar mesa' })).toBeInTheDocument();
  expect(localStorage.getItem('burdo:reservation:v1')).toBe('null');

  await user.click(booking().getByRole('button', { name: 'Deshacer' }));
  expect(booking().getByText('4 personas, a nombre de Ana Ruiz')).toBeInTheDocument();
});

test('cambiar parte de lo reservado, aunque la cuenta diga otro número de personas', async () => {
  const { user } = await renderApp();
  await book(user);
  await user.click(screen.getAllByRole('button', { name: /^Añadir a mi mesa/ })[0]!);
  await user.click(screen.getAllByRole('button', { name: /^Mi mesa/ })[0]!);
  await user.click(screen.getByRole('button', { name: 'Añadir uno: personas' }));
  await user.click(screen.getByRole('button', { name: 'Cerrar' }));

  await user.click(booking().getByRole('button', { name: 'Cambiar' }));
  expect(booking().getByRole('radio', { name: '4' })).toBeChecked();
  expect(booking().getByRole('radio', { name: /^8:00/ })).toBeChecked();
  expect(booking().getByLabelText('¿A nombre de quién?')).toHaveValue('Ana Ruiz');

  await user.click(booking().getByRole('radio', { name: '6' }));
  await user.click(booking().getByRole('button', { name: 'Guardar cambios' }));
  expect(booking().getByText(/^6 personas/)).toBeInTheDocument();
});

test('la reserva sigue ahí al volver y desaparece cuando ya pasó', async () => {
  const first = await renderApp();
  await book(first.user);
  first.unmount();

  const second = await renderApp('2026-12-31T18:00:00Z');
  expect(screen.getByRole('heading', { name: 'Mesa guardada' })).toBeInTheDocument();
  second.unmount();

  await renderApp('2027-01-01T18:00:00Z');
  expect(screen.getByRole('heading', { name: 'Guarda tu mesa' })).toBeInTheDocument();
});

test('si el navegador no deja guardar, lo dice', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('lleno', 'QuotaExceededError');
  });
  const { user } = await renderApp();
  await book(user);
  expect(booking().getByRole('alert')).toHaveTextContent('se pierde al cerrar la página');
  expect(screen.getByRole('heading', { name: 'Mesa guardada' })).toBeInTheDocument();
});

test('descarga un .ics con la hora de Neiva en UTC', async () => {
  const files: Blob[] = [];
  URL.createObjectURL = file => {
    files.push(file as Blob);
    return 'blob:mesa';
  };
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockReturnValue();

  const { user } = await renderApp();
  await book(user);
  await user.click(booking().getByRole('button', { name: 'Añadir al calendario' }));
  expect(await files[0]!.text()).toContain('DTSTART:20270101T010000Z');
});
