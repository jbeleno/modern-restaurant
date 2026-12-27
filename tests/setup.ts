import '@testing-library/jest-dom/vitest';

// jsdom no maqueta ni abre diálogos: esto es lo mínimo para que la interfaz funcione.
if (typeof window !== 'undefined') {
  vi.stubGlobal(
    'IntersectionObserver',
    vi.fn(
      class {
        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = vi.fn();
      }
    )
  );
  Element.prototype.scrollIntoView = vi.fn();
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
  window.matchMedia = query =>
    Object.assign(new EventTarget(), { matches: false, media: query }) as MediaQueryList;
}
