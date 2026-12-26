import { z } from 'zod/mini';
import { createPersistentStore } from '../../src/lib/persistentStore';

const KEY = 'prueba';
const create = () => createPersistentStore<string | null>(KEY, z.nullable(z.string()), null);

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

test('al vaciarlo, quien escucha ya no ve el valor anterior', () => {
  const store = create();
  store.set('mesa');
  const seen: (string | null)[] = [];
  store.subscribe(() => seen.push(store.get()));
  store.set(null);
  expect(seen).toEqual([null]);
});

test.each(['{roto', '42'])('un valor guardado inválido (%s) no llega a la interfaz', stored => {
  localStorage.setItem(KEY, stored);
  expect(create().get()).toBeNull();
});

test('se entera de lo que cambia otra pestaña hasta que nadie escucha', () => {
  const store = create();
  const listener = vi.fn();
  const unsubscribe = store.subscribe(listener);

  localStorage.setItem(KEY, '"otra"');
  window.dispatchEvent(new StorageEvent('storage', { key: 'ajena' }));
  expect(listener).not.toHaveBeenCalled();
  window.dispatchEvent(new StorageEvent('storage', { key: KEY }));
  expect(store.get()).toBe('otra');

  unsubscribe();
  window.dispatchEvent(new StorageEvent('storage', { key: KEY }));
  expect(listener).toHaveBeenCalledTimes(1);
});
