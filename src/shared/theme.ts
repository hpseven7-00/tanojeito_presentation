/**
 * TEMAS DE COR
 *
 * Cada painel simulado pode ser claro ou escuro e ter uma "cor de destaque"
 * (verde, azul, roxo...). Este arquivo guarda as cores e gera as variáveis CSS.
 */
import type { CSSProperties } from 'react';

/** [nome, cor, rgb, tinta sobre a cor, cor 2 (claro), cor 2 (escuro), fundo suave, cor 4] */
type Accent = [string, string, string, string, string, string, string, string];

/** Paleta de cores de destaque disponíveis. */
export const ACCENTS: Record<string, Accent> = {
  verde: ['Verde', '#76BA1B', '118,186,27', '#0b0f0c', '#4C9A2A', '#A4DE02', '#EAF5E3', '#ACDF87'],
  amarelo: ['Amarelo', '#ffc928', '255,201,40', '#1a1400', '#9a6f00', '#ffd95c', '#fff4cf', '#ffe08a'],
  vermelho: ['Vermelho', '#ff4d4f', '255,77,79', '#fff', '#c4252a', '#ff8a8b', '#ffe3e3', '#ffb3b3'],
  roxo: ['Roxo', '#9b6bff', '155,107,255', '#fff', '#6a3fd1', '#c3a6ff', '#efe7ff', '#d4c2ff'],
  azul: ['Azul', '#3b9bff', '59,155,255', '#fff', '#1c6fd1', '#8fc4ff', '#e2f0ff', '#b8dbff'],
  rosa: ['Rosa', '#ff5fa8', '255,95,168', '#fff', '#c92f78', '#ff9cc9', '#ffe4f0', '#ffc2de'],
  laranja: ['Laranja', '#ff8a1f', '255,138,31', '#1a0d00', '#b85600', '#ffb36b', '#ffeedd', '#ffcf9e'],
  mono: ['Preto e branco', '#0e1411', '14,20,17', '#fff', '#0e1411', '#f1f5f2', '#eef0ed', '#f1f5f2'],
};

export type ThemeMode = 'claro' | 'escuro';

/** Tema de um painel: modo (claro/escuro) + chave da cor de destaque (ex.: 'verde'). */
export interface Theme {
  mode: ThemeMode;
  ac: string;
}

/** Classes do monitor de um painel (equivale ao thInject do legado). */
export function panelThemeClass(t: Theme): string {
  // 'tpl' = tema claro; 'tpa' = classe base de todo painel temático.
  return (t.mode === 'claro' ? 'tpl ' : '') + 'tpa';
}

/** Variáveis CSS do painel (equivale ao thVarsP do legado). */
export function panelThemeVars(t: Theme): CSSProperties {
  // Se a cor não existir, usa verde como padrão.
  const a = ACCENTS[t.ac] ?? ACCENTS.verde;
  const dk = t.mode === 'escuro';
  let [, ac, rgb, ink] = a;
  // Caso especial: "preto e branco" no modo escuro inverte para branco.
  if (t.ac === 'mono' && dk) {
    ac = '#f1f5f2';
    rgb = '241,245,242';
    ink = '#0b0f0c';
  }
  const vars: Record<string, string> = {};
  // No modo claro, troca as cores de fundo/texto do painel.
  if (t.mode === 'claro') {
    Object.assign(vars, { '--pin2': '#eef1ec', '--pin0': '#f4f6f2', '--pmu': '#5b665f', '--pink': '#0e1411' });
  }
  // Variáveis de destaque que o CSS usa (--ac, --ac2...), ajustadas para claro/escuro.
  Object.assign(vars, {
    '--ac': ac,
    '--act': dk ? ac : t.ac === 'mono' ? '#0e1411' : a[4],
    '--acrgb': rgb,
    '--acink': ink,
    '--ac2': dk ? a[5] : a[4],
    '--ac3': dk ? `rgba(${rgb},.16)` : a[6],
    '--ac4': dk ? a[7] : a[4],
  });
  return vars as CSSProperties;
}

/** Fundo da bolinha de cor no seletor de destaque. */
export function swatchBackground(key: string): string {
  // "Preto e branco" mostra uma bolinha metade preta, metade branca.
  return key === 'mono' ? 'linear-gradient(135deg,#0e1411 50%,#f1f5f2 50%)' : ACCENTS[key][1];
}
