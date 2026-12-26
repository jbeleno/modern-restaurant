import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import './styles/global.css';

const root = document.getElementById('root');
if (!root) throw new Error('Falta #root en index.html');

const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// En desarrollo el HTML llega vacío; en producción, prerenderizado.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
