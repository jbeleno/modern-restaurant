type Callback = (entries: IntersectionObserverEntry[]) => void;

const observers = new Set<{ callback: Callback; targets: Set<Element> }>();

/** Cambia el observador de jsdom, que no maqueta, por uno al que se le dice qué se ve. */
export function installFakeObserver() {
  observers.clear();
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      private readonly entry: { callback: Callback; targets: Set<Element> };
      constructor(callback: Callback) {
        this.entry = { callback, targets: new Set() };
        observers.add(this.entry);
      }
      observe(target: Element) {
        this.entry.targets.add(target);
      }
      disconnect() {
        observers.delete(this.entry);
      }
    }
  );
}

/** Avisa a quien observe `target` de que entra o sale de la pantalla. */
export function setInView(target: Element, isIntersecting: boolean) {
  for (const { callback, targets } of observers) {
    if (targets.has(target)) callback([{ target, isIntersecting } as IntersectionObserverEntry]);
  }
}
