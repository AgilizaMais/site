import { useSyncExternalStore } from 'react';
import type { Product } from './content';

/** Estado mínimo compartilhado entre seções, sem contexto React. */
function createStore<T>(initial: T) {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set(next: T) {
      value = next;
      listeners.forEach((l) => l());
    },
    subscribe(l: () => void) {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
  };
}

/** Peça escolhida na coleção ("Quero essa") → preenche o "Monte seu pedido". */
export const chosenProduct = createStore<Product | null>(null);

export function useChosenProduct() {
  return useSyncExternalStore(chosenProduct.subscribe, chosenProduct.get, () => null);
}
