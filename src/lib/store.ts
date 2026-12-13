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
  /** lê o estado atual */
  get(): T;
  /** altera o estado e avisa quem estiver escutando */
  update(change: (draft: T) => void): void;
  /** começa a escutar mudanças; devolve a função para parar */
  subscribe(listener: () => void): () => void;
}

/** Cria um store com um valor inicial. */
export function createStore<T>(initial: T): Store<T> {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    update(change) {
      // Copia o estado inteiro, deixa a função alterar a cópia e troca o original pela cópia.
      // Assim o React percebe que é um objeto novo e redesenha.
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

/** Hook: usa o store dentro de um componente e redesenha quando ele muda. */
export function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(store.subscribe, store.get);
}
