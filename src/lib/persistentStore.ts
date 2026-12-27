import type { Store } from './store';

interface Schema<T> {
  safeParse: (value: unknown) => { success: true; data: T } | { success: false };
}

/** Estado compartido entre componentes y pestañas, guardado en localStorage y validado al leerlo. */
export function createPersistentStore<T>(key: string, schema: Schema<T>, initial: T): Store<T> {
  const listeners = new Set<() => void>();
  let current: T | undefined;

  const read = (): T => {
    try {
      const result = schema.safeParse(JSON.parse(localStorage.getItem(key) ?? 'null'));
      return result.success ? result.data : initial;
    } catch {
      return initial;
    }
  };

  const notify = () => {
    for (const listener of listeners) listener();
  };

  const onStorage = (event: StorageEvent) => {
    if (event.key !== key && event.key !== null) return;
    current = read();
    notify();
  };

  return {
    initial,
    get: () => {
      // `null` es un valor guardado válido: solo `undefined` significa «sin leer».
      if (current === undefined) current = read();
      return current;
    },
    set: next => {
      current = next;
      notify();
      try {
        localStorage.setItem(key, JSON.stringify(next));
        return true;
      } catch {
        return false;
      }
    },
    subscribe: listener => {
      if (listeners.size === 0) window.addEventListener('storage', onStorage);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) window.removeEventListener('storage', onStorage);
      };
    },
  };
}
