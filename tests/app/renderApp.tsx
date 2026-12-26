import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

/** Sábado 26 de diciembre de 2026, 13:00 en Neiva. */
export const SATURDAY_1PM = '2026-12-26T18:00:00Z';

/** Monta la página con los almacenes recién leídos, como al abrir una pestaña nueva. */
export async function renderApp(now = SATURDAY_1PM) {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(now) });
  vi.resetModules();
  const { App } = await import('../../src/App');
  return { user: userEvent.setup(), ...render(<App />) };
}

export function resetBrowser() {
  vi.useRealTimers();
  vi.restoreAllMocks();
  localStorage.clear();
}
