/**
 * PEÇAS VISUAIS REUTILIZÁVEIS DO PAINEL DA PLATAFORMA
 * Ícones do menu, etiquetas coloridas (Tag), cartões de número (Kpi),
 * botões de filtro (Chip) e formatação de dinheiro (money).
 */
import type { CSSProperties, ReactNode } from 'react';
import type { AdminTab } from './data';

/** Desenhos (24×24, traço) dos itens do menu da central. */
const ICONS: Record<AdminTab, ReactNode> = {
  ver: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="3" y="14" width="7" height="7" rx="2" />
      <rect x="14" y="14" width="7" height="7" rx="2" />
    </>
  ),
  loja: <path d="M4 10h16v10H4zM3 6h18l-1 4H4zM9 20v-5h6v5" />,
  den: <path d="M5 21V4h11l-2 4 2 4H5" />,
  sup: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01" />
    </>
  ),
  fin: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  usr: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2 20a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 7M18 20a6 6 0 0 0-2-4.5" />
    </>
  ),
  ent: (
    <>
      <circle cx="6" cy="17" r="3" />
      <circle cx="18" cy="17" r="3" />
      <path d="M6 17l4-7h5l3 7M14 6h3" />
    </>
  ),
  aud: <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />,
  cfg: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" />
    </>
  ),
  perfil: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
    </>
  ),
};

export function AdminIcon({ name, size = 20 }: { name: AdminTab; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[name]}
    </svg>
  );
}

/** Etiqueta colorida (x-gr verde, x-rd vermelho, x-yl amarelo, x-bl azul, x-pu roxo). */
export function Tag({ tone = '', style, children }: { tone?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <span className={tone ? `tg2 ${tone}` : 'tg2'} style={style}>
      {children}
    </span>
  );
}

interface KpiProps {
  label: ReactNode;
  value: ReactNode;
  note?: ReactNode;
  /** destaque (fundo na cor da marca) */
  dark?: boolean;
  valueClass?: string;
}

export function Kpi({ label, value, note, dark, valueClass }: KpiProps) {
  return (
    <div className={dark ? 'kpi dk' : 'kpi'}>
      <small>{label}</small>
      <b className={valueClass}>{value}</b>
      {note !== undefined && <span>{note}</span>}
    </div>
  );
}

/** Botão-pílula de filtro ("ch"), aceso quando `on`. */
export function Chip({ on, onClick, style, children }: { on?: boolean; onClick: () => void; style?: CSSProperties; children: ReactNode }) {
  return (
    <button className={on ? 'ch on' : 'ch'} style={style} onClick={onClick}>
      {children}
    </button>
  );
}

/** Valor grande em reais: "R$ 6,12 mi" ou "R$ 218 mil". */
export function money(v: number): string {
  return v >= 1e6
    ? 'R$ ' + (v / 1e6).toFixed(2).replace('.', ',') + ' mi'
    : 'R$ ' + Math.round(v / 1e3).toLocaleString('pt-BR') + ' mil';
}

/** Tom da etiqueta de gravidade de uma denúncia. */
export const severityTone = (g: string) => (g === 'Grave' ? 'x-rd' : g === 'Média' ? 'x-yl' : '');
