import { act } from '@testing-library/react';
import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { App } from '../../src/App';

test('hidrata el HTML prerenderizado sin diferencias', async () => {
  const container = document.createElement('div');
  const app = (
    <StrictMode>
      <App />
    </StrictMode>
  );
  container.innerHTML = renderToString(app);
  document.body.append(container);
  const onRecoverableError = vi.fn();
  const root = await act(() => hydrateRoot(container, app, { onRecoverableError }));
  expect(onRecoverableError).not.toHaveBeenCalled();
  expect(container).toHaveTextContent(/Abierto ahora|Cerrado\. Abrimos/);
  act(() => {
    root.unmount();
  });
});
