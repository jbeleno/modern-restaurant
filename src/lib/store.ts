import { useSyncExternalStore } from 'react';

export interface Store<T> {
  get: () => T;
  /** Devuelve `false` si el navegador no dejó guardar: el valor vale solo hasta cerrar la página. */
  set: (next: T) => boolean;
  subscribe: (listener: () => void) => () => void;
  initial: T;
}

/** Estado compartido entre componentes que se pierde al cerrar la página. */
export function createMemoryStore<T>(initial: T): Store<T> {
  const listeners = new Set<() => void>();
  let current = initial;
  return {
    initial,
    get: () => current,
    set: next => {
      current = next;
      for (const listener of listeners) listener();
      return true;
    },
    subscribe: listener => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export const useStore = <T>(store: Store<T>): T =>
  useSyncExternalStore(store.subscribe, store.get, () => store.initial);
