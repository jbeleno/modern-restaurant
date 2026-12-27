/** Llama a `run` cuando la página ha terminado de cargar lo que se ve al entrar, o ya si terminó. */
export function onceLoaded(run: () => void, signal: AbortSignal) {
  if (document.readyState === 'complete') run();
  else window.addEventListener('load', run, { once: true, signal });
}
