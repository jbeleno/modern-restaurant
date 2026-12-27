import { fireEvent, screen, within } from '@testing-library/react';
import { renderApp, resetBrowser } from './renderApp';

afterEach(resetBrowser);

const dial = () => screen.getByRole('slider', { name: /^El patio/ });
const cover = () => within(screen.getByRole('region', { name: 'Falta usted' }));
const pickHour = (minutes: number) => fireEvent.change(dial(), { target: { value: minutes } });

test.each([
  ['2026-12-27T01:10:00Z', 'de noche, a la hora de Neiva', /^8:10/, 'El patio a esta hora:'],
  ['2026-12-26T18:00:00Z', 'de día, con los faroles encendidos', /^7:30/, 'El patio a las'],
])('a las %s se entra %s', async (now, _, time, label) => {
  await renderApp(now);
  expect(dial()).toHaveAttribute('aria-valuetext', expect.stringMatching(time));
  expect(cover().getByText(label, { exact: false })).toBeInTheDocument();
});

test('el dial va de la apertura al cierre y cambia la hora', async () => {
  await renderApp();
  expect(dial()).toHaveAttribute('min', '660');
  expect(dial()).toHaveAttribute('max', '1320');
  pickHour(12 * 60);
  expect(dial()).toHaveAttribute('aria-valuetext', expect.stringMatching(/^12:00/));
});

test('la hora que se deja en el dial llega propuesta a la reserva', async () => {
  const { user } = await renderApp();
  pickHour(19 * 60 + 40);
  await user.click(cover().getByRole('link', { name: 'Reservar mesa' }));

  const sheet = within(screen.getByRole('dialog', { name: 'Reservar mesa' }));
  expect(sheet.getByRole('radio', { name: /^7:30/ })).toBeChecked();
  expect(sheet.getByText(/Mesa para 2, hoy a las 7:30/)).toBeInTheDocument();
});

test('si esa hora ya pasó hoy, la reserva se abre en el primer día que la tiene', async () => {
  const { user } = await renderApp();
  pickHour(12 * 60 + 40);
  await user.click(cover().getByRole('link', { name: 'Reservar mesa' }));

  const sheet = within(screen.getByRole('dialog', { name: 'Reservar mesa' }));
  expect(sheet.getByRole('radio', { name: /^Mañana/ })).toBeChecked();
  expect(sheet.getByText(/Mesa para 2, mañana a las 12:30/)).toBeInTheDocument();

  await user.click(sheet.getByRole('radio', { name: /^Hoy/ }));
  expect(sheet.getByRole('radio', { name: /^Hoy/ })).toBeChecked();
  expect(sheet.getByRole('alert')).toHaveTextContent(
    /^Hoy no hay mesa a las 12:30\sp\.\sm\. Elija otra hora\.$/
  );
});

test('manda el último gesto: la hora tocada, o la del dial si se mueve después', async () => {
  const { user } = await renderApp();
  const sheet = () => within(screen.getByRole('dialog', { name: 'Reservar mesa' }));
  const open = () => user.click(cover().getByRole('link', { name: 'Reservar mesa' }));
  const close = () => user.click(sheet().getByRole('button', { name: 'Cerrar' }));

  await open();
  await user.click(sheet().getByRole('radio', { name: /^7:00/ }));
  await close();
  await open();
  expect(sheet().getByText(/Mesa para 2, hoy a las 7:00/)).toBeInTheDocument();
  await close();

  pickHour(12 * 60 + 40);
  await open();
  expect(sheet().getByText(/Mesa para 2, mañana a las 12:30/)).toBeInTheDocument();
  await user.click(sheet().getByRole('radio', { name: /^1:30/ }));
  await close();

  pickHour(20 * 60 + 25);
  await open();
  expect(sheet().getByText(/Mesa para 2, hoy a las 8:30/)).toBeInTheDocument();
});

test('sin tocar el dial no se propone ninguna hora', async () => {
  const { user } = await renderApp();
  await user.click(cover().getByRole('link', { name: 'Reservar mesa' }));
  const sheet = within(screen.getByRole('dialog', { name: 'Reservar mesa' }));
  for (const radio of sheet.getAllByRole('radio', { name: /:\d\d/ }))
    expect(radio).not.toBeChecked();
  expect(sheet.getByText('Elija la hora y mire el patio.')).toBeInTheDocument();

  await user.click(sheet.getByRole('radio', { name: /^8:00/ }));
  expect(sheet.getByText(/^8:00/, { selector: 'strong' })).toBeInTheDocument();
});

test('reservar en la hoja cambia el letrero y todos los botones', async () => {
  const { user } = await renderApp();
  pickHour(20 * 60);
  await user.click(cover().getByRole('link', { name: 'Reservar mesa' }));
  const sheet = within(document.querySelectorAll('dialog')[1]!);
  await user.type(sheet.getByLabelText('¿A nombre de quién?'), 'Ana Ruiz');
  await user.click(sheet.getByRole('button', { name: 'Guardar mesa' }));

  expect(screen.getByRole('dialog', { name: 'Su mesa' })).toContainElement(
    document.activeElement as HTMLElement
  );
  expect(sheet.getByText('2 personas, a nombre de Ana Ruiz')).toBeInTheDocument();
  expect(sheet.getByText(/Falta\s+poco/)).toBeInTheDocument();
  expect(cover().getByRole('link', { name: 'Su mesa' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Mesa guardada' })).toBeInTheDocument();
});

test('lo que se elige en la hoja sigue elegido al final de la página', async () => {
  const { user } = await renderApp();
  await user.click(cover().getByRole('link', { name: 'Reservar mesa' }));
  const sheet = within(document.querySelectorAll('dialog')[1]!);
  await user.click(sheet.getByRole('radio', { name: '5' }));
  await user.click(sheet.getByRole('radio', { name: /^8:00/ }));
  await user.click(sheet.getByRole('button', { name: 'Cerrar' }));

  const end = within(screen.getByRole('region', { name: 'Guarde su mesa' }));
  expect(end.getByRole('radio', { name: '5' })).toBeChecked();
  expect(end.getByRole('radio', { name: /^8:00/ })).toBeChecked();
});

test('de la cuenta se pasa a la reserva sin dos hojas abiertas', async () => {
  const { user } = await renderApp();
  await user.click(screen.getByRole('button', { name: 'Añadir a la cuenta: Lechón Asado' }));
  await user.click(screen.getAllByRole('button', { name: /^La cuenta/ })[0]!);
  await user.click(screen.getByRole('link', { name: 'Reservar mesa para 2' }));
  expect([...document.querySelectorAll('dialog')].map(dialog => dialog.open)).toEqual([
    false,
    true,
  ]);
});
