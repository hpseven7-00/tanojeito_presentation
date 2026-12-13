import { useSyncExternalStore } from 'react';
import type { Theme } from './shared/theme';

/**
 * Ponte entre o código legado (src/legacy/app.js) e o React.
 *
 * O legado continua dono do estado global `S` e das telas ainda não migradas.
 * Ele chama `attach` uma vez, entregando as estruturas que o React lê, e
 * `notify` sempre que o painel lateral precisa ser redesenhado.
 */

// ---------------------------------------------------------------------------
// PAPÉIS (quem o visitante "interpreta" na demonstração)
//   cli = cliente | cx = caixa | sep = separador | ent = entregador
//   dn  = dono    | ad = plataforma (equipe interna)
// ---------------------------------------------------------------------------
export type RoleKey = 'cli' | 'cx' | 'sep' | 'ent' | 'dn' | 'ad';

/** Todos os papéis do legado. */
export const ROLE_ORDER: RoleKey[] = ['cli', 'cx', 'sep', 'ent', 'dn', 'ad'];

/**
 * Papéis mostrados na barra, na ordem da demonstração para lojistas: o dono primeiro.
 * A Plataforma (visão interna da equipe Tá No Jeito) fica fora, com um link no rodapé.
 */
export const BAR_ROLES: RoleKey[] = ['dn', 'cx', 'sep', 'ent', 'cli'];

/** Papéis que usam a tela larga (monitor) em vez do celular. */
export const WIDE_ROLES = new Set<RoleKey>(['dn', 'ad', 'sep', 'cx']);

// ---------------------------------------------------------------------------
// TIPOS DOS DADOS QUE O LEGADO ENTREGA
// (são listas simples no formato [a, b, c] para economizar espaço)
// ---------------------------------------------------------------------------

/** [id, título, dica] */
export type Mission = [id: string, title: string, hint: string];

/** [nome, título com <em>, descrição] */
export type RoleInfo = [name: string, headline: string, lead: string];

/** [id, pergunta, opções] */
export type Question = [id: string, text: string, options: string[]];

/** Papéis cuja tela já é feita em React (a abertura/splash ainda é do legado). */
export const MIGRATED_ROLES = new Set<RoleKey>(['ad']);

/** Estado global do legado (o objeto `S` dentro de app.js). */
export interface LegacyState {
  /** papel aberto agora */
  role: RoleKey;
  /** ids das tarefas (missões) já concluídas */
  done: Set<string>;
  /** momento em que a demonstração começou */
  t0: number;
  /** papéis cuja tela de abertura já foi passada */
  seen: Partial<Record<RoleKey, number>>;
  /** tema (claro/escuro + destaque) de cada papel; a abertura do legado também usa */
  thr: Record<RoleKey, Theme>;
}

/** Tudo o que o legado expõe para o React ler ou chamar. */
export interface LegacyApi {
  S: LegacyState;
  /** tarefas de cada papel */
  MS: Record<RoleKey, Mission[]>;
  /** textos de apresentação de cada papel */
  ROLES: Record<RoleKey, RoleInfo>;
  /** ícone de cada papel */
  RIC: Record<RoleKey, string>;
  /** tempo estimado de cada demonstração */
  RTIME: Record<RoleKey, string>;
  /** aparelho simulado (celular, monitor...) de cada papel */
  RDEV: Record<RoleKey, string>;
  LOGO: string;
  /** perguntas do questionário */
  QS: Question[];
  /** troca o papel aberto */
  setRole(role: RoleKey): void;
  /** marca uma tarefa como concluída */
  mark(missionId: string): void;
  /** redesenha a tela simulada */
  drawStage(): void;
  /** aviso rápido na tela (usa o elemento #toast do palco atual) */
  toast(text: string): void;
  /** relógio simulado compartilhado ("14:12", avança a cada chamada) */
  tm(): string;
}

/** Marcas de animação válidas só para o redesenho em que foram enviadas. */
export interface NotifyFlags {
  /** missão recém-concluída (anima o item) */
  jd?: string | null;
  /** acabou de trocar de papel (anima a lista) */
  rin?: number;
}

/** Funções que o legado chama para conversar com o React. */
export interface LegacyBridge {
  attach(api: LegacyApi): void;
  /** pede um novo render; com `flags`, também troca as marcas de animação */
  notify(flags?: NotifyFlags): void;
  isMigrated(role: RoleKey): boolean;
  /** o visitante acabou de passar da abertura: anima a entrada do palco React */
  enterStage(): void;
}

// ---------------------------------------------------------------------------
// ESTADO INTERNO DA PONTE (fica fora do React, num nível de módulo)
// ---------------------------------------------------------------------------
let api: LegacyApi | null = null; // o que o legado entregou em `attach`
let flags: NotifyFlags = {}; // marcas de animação do último aviso
let enterSeq = 0; // contador: aumenta quando deve animar a entrada do palco React
let version = 0; // contador: aumenta a cada `notify`, faz o React redesenhar
const listeners = new Set<() => void>(); // componentes React inscritos para receber avisos

/** Objeto entregue ao legado (em src/legacy/index.ts). */
export const bridge: LegacyBridge = {
  attach(a) {
    api = a;
  },
  notify(f) {
    if (f) flags = f;
    version++;
    // Avisa todos os componentes inscritos para redesenharem.
    listeners.forEach((l) => l());
  },
  isMigrated: (role) => MIGRATED_ROLES.has(role),
  enterStage() {
    enterSeq++;
  },
};

/** Inscreve um componente para ser avisado; devolve a função que cancela a inscrição. */
function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** O que os componentes recebem ao usar `useLegacy`. */
export interface LegacySnapshot {
  api: LegacyApi;
  flags: NotifyFlags;
  /** muda cada vez que o palco React deve animar a entrada */
  enterSeq: number;
}

/** Re-renderiza o componente sempre que o legado chamar `notify`. */
export function useLegacy(): LegacySnapshot | null {
  // useSyncExternalStore é o jeito oficial do React de "escutar" um estado externo.
  useSyncExternalStore(subscribe, () => version);
  return api ? { api, flags, enterSeq } : null;
}
