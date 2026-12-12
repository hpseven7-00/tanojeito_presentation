import { useSyncExternalStore } from 'react';

/**
 * Store mínimo fora do React: o estado sobrevive quando o componente desmonta
 * (ex.: o visitante troca de papel e depois volta), como no protótipo original.
 *
 * `update` recebe uma cópia do estado para alterar à vontade (estilo "rascunho")
 * e avisa os componentes inscritos. Os efeitos colaterais (toast, missão) ficam
 * fora do `update`, no código que o chama.
 */
export interface Store<T> {
  get(): T;
  update(change: (draft: T) => void): void;
  subscribe(listener: () => void): () => void;
}

export function createStore<T>(initial: T): Store<T> {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    update(change) {
      const draft = structuredClone(state);
      change(draft);
      state = draft;
      listeners.forEach((l) => l());
    },
    subscribe(l) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
  };
}

export function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(store.subscribe, store.get);
}
