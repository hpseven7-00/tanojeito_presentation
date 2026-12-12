import { useSyncExternalStore } from 'react';
import type { Theme } from './shared/theme';

/**
 * Ponte entre o código legado (src/legacy/app.js) e o React.
 *
 * O legado continua dono do estado global `S` e das telas ainda não migradas.
 * Ele chama `attach` uma vez, entregando as estruturas que o React lê, e
 * `notify` sempre que o painel lateral precisa ser redesenhado.
 */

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

/** [id, título, dica] */
export type Mission = [id: string, title: string, hint: string];

/** [nome, título com <em>, descrição] */
export type RoleInfo = [name: string, headline: string, lead: string];

/** [id, pergunta, opções] */
export type Question = [id: string, text: string, options: string[]];

/** Papéis cuja tela já é feita em React (a abertura/splash ainda é do legado). */
export const MIGRATED_ROLES = new Set<RoleKey>(['ad']);

export interface LegacyState {
  role: RoleKey;
  done: Set<string>;
  t0: number;
  /** papéis cuja tela de abertura já foi passada */
  seen: Partial<Record<RoleKey, number>>;
  /** tema (claro/escuro + destaque) de cada papel; a abertura do legado também usa */
  thr: Record<RoleKey, Theme>;
}

export interface LegacyApi {
  S: LegacyState;
  MS: Record<RoleKey, Mission[]>;
  ROLES: Record<RoleKey, RoleInfo>;
  RIC: Record<RoleKey, string>;
  RTIME: Record<RoleKey, string>;
  RDEV: Record<RoleKey, string>;
  LOGO: string;
  QS: Question[];
  setRole(role: RoleKey): void;
  mark(missionId: string): void;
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

export interface LegacyBridge {
  attach(api: LegacyApi): void;
  /** pede um novo render; com `flags`, também troca as marcas de animação */
  notify(flags?: NotifyFlags): void;
  isMigrated(role: RoleKey): boolean;
  /** o visitante acabou de passar da abertura: anima a entrada do palco React */
  enterStage(): void;
}

let api: LegacyApi | null = null;
let flags: NotifyFlags = {};
let enterSeq = 0;
let version = 0;
const listeners = new Set<() => void>();

export const bridge: LegacyBridge = {
  attach(a) {
    api = a;
  },
  notify(f) {
    if (f) flags = f;
    version++;
    listeners.forEach((l) => l());
  },
  isMigrated: (role) => MIGRATED_ROLES.has(role),
  enterStage() {
    enterSeq++;
  },
};

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export interface LegacySnapshot {
  api: LegacyApi;
  flags: NotifyFlags;
  /** muda cada vez que o palco React deve animar a entrada */
  enterSeq: number;
}

/** Re-renderiza o componente sempre que o legado chamar `notify`. */
export function useLegacy(): LegacySnapshot | null {
  useSyncExternalStore(subscribe, () => version);
  return api ? { api, flags, enterSeq } : null;
}
