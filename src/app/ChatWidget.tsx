/**
 * ATENDIMENTO ONLINE (CHAT) — com a Marília, do Atendimento
 *
 * Botão redondo no canto da tela que abre uma janela de conversa com a IA.
 * Nome, cargo e foto da atendente ficam no objeto ATTENDANT, mais abaixo.
 * As mensagens vão para /api/chat (criado no vite.config.ts), que repassa ao Claude.
 *
 * Diferenciais:
 *  - sabe em que página a pessoa está (e qual a próxima tarefa da demonstração);
 *  - sugere perguntas prontas, que mudam conforme a página;
 *  - a conversa fica só na memória da página: ao recarregar (F5), ela começa do zero.
 */
import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import type { RoleKey } from '../bridge';
import { demoOf } from './demos';
import { Icon } from './Icon';
import { LOGO } from './SiteHeader';

/** Onde o visitante está agora (enviado ao servidor para a IA entender o contexto). */
export interface ChatContext {
  page: 'home' | 'demos' | 'demo';
  /** papel da demonstração aberta */
  role?: RoleKey;
  /** próxima tarefa a fazer, com a dica ("Abra o caixa (digite o PIN)") */
  task?: string;
  /** tarefas já feitas e total da demonstração aberta */
  done?: number;
  total?: number;
  /** seção da apresentação que está na tela (preenchido na hora do envio) */
  section?: string;
}

/** Uma mensagem da conversa: de quem é, o texto e a hora (em milissegundos). */
type Message = {
  role: 'user' | 'assistant';
  content: string;
  at: number;
};

const NUDGE_KEY = 'tnj-chat-nudge'; // marca que o balão-convite já apareceu
const MAX_LEN = 2000; // limite de caracteres por mensagem (o servidor confere também)

// Tamanho e posição da janela do chat. O botão do cabeçalho alterna entre 3 tamanhos prontos;
// as 4 bordas e os 4 cantos podem ser arrastados em qualquer direção.
const SIZE_KEY = 'tnj-chat-size-v2';
const SIZES: { label: string; w: number; h: number }[] = [
  { label: 'Pequeno', w: 400, h: 600 },
  { label: 'Médio', w: 500, h: 720 },
  { label: 'Grande', w: 640, h: 840 },
];
const MIN_W = 340;
const MIN_H = 440;
const GAP = 8; // folga mínima até a borda da tela
const HOME = { r: 16, b: 96 }; // posição padrão: canto inferior direito, acima do botão redondo

/** w/h = tamanho; r/b = distância da borda direita e da inferior da tela. */
type Size = { w: number; h: number; r: number; b: number };
type Dir = 'n' | 's' | 'e' | 'w' | 'nw' | 'ne' | 'sw' | 'se';

/** [direção, posição/cursor da alça, cor da bolinha do canto]. */
const HANDLES: [Dir, string, string?][] = [
  ['n', 'top-0 right-6 left-6 h-2 cursor-ns-resize hover:bg-brand-500/40'],
  ['s', 'right-6 bottom-0 left-6 h-2 cursor-ns-resize hover:bg-brand-500/40'],
  ['w', 'top-6 bottom-6 left-0 w-2 cursor-ew-resize hover:bg-brand-500/40'],
  ['e', 'top-6 right-0 bottom-6 w-2 cursor-ew-resize hover:bg-brand-500/40'],
  ['nw', 'top-0 left-0 size-6 cursor-nwse-resize', 'bg-white/60'],
  ['ne', 'top-0 right-0 size-6 cursor-nesw-resize', 'bg-white/60'],
  ['sw', 'bottom-0 left-0 size-6 cursor-nesw-resize', 'bg-stone-300'],
  ['se', 'right-0 bottom-0 size-6 cursor-nwse-resize', 'bg-stone-300'],
];

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));

/** Mantém tamanho e posição dentro do mínimo e do que cabe na tela. */
function clampSize(s: Size): Size {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const w = clamp(s.w, MIN_W, vw - 2 * GAP);
  const h = clamp(s.h, MIN_H, vh - 2 * GAP);
  return {
    w: Math.round(w),
    h: Math.round(h),
    r: Math.round(clamp(s.r, GAP, vw - GAP - w)),
    b: Math.round(clamp(s.b, GAP, vh - GAP - h)),
  };
}

/** Um dos tamanhos prontos, de volta à posição padrão. */
function presetSize(p: { w: number; h: number }): Size {
  const h = Math.min(p.h, window.innerHeight - HOME.b - GAP);
  return clampSize({ w: p.w, h, ...HOME });
}

function isSize(p: unknown): p is Size {
  return (
    typeof p === 'object' &&
    p !== null &&
    (['w', 'h', 'r', 'b'] as const).every((k) => k in p && typeof (p as Record<string, unknown>)[k] === 'number')
  );
}

/** Tamanho guardado da última vez (padrão: Médio). */
function loadSize(): Size {
  try {
    const p: unknown = JSON.parse(readStorage(SIZE_KEY) ?? 'null');
    if (isSize(p)) return clampSize(p);
  } catch {
    // usa o padrão
  }
  return presetSize(SIZES[1]);
}

// ---------------------------------------------------------------------------
// Guardar/ler a conversa da sessão (com proteção: o navegador pode bloquear)
// ---------------------------------------------------------------------------
function readStorage(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string) {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // sem armazenamento: só o tamanho do chat não é lembrado
  }
}

/**
 * Prepara o histórico para o servidor, respeitando os limites dele:
 * no máximo 20 mensagens, 12.000 caracteres e começando por uma do usuário.
 */
function trimHistory(list: Message[]) {
  let out = list.slice(-20).map(({ role, content }) => ({ role, content }));
  const total = () => out.reduce((n, m) => n + m.content.length, 0);
  while (out.length > 1 && (out[0].role !== 'user' || total() > 12000)) out = out.slice(1);
  return out;
}

// ---------------------------------------------------------------------------
// Leitura da resposta do servidor
// ---------------------------------------------------------------------------
/** Pega a mensagem de erro da resposta do servidor, se houver. */
function responseError(payload: unknown): string | null {
  if (typeof payload !== 'object' || payload === null || !('error' in payload)) return null;
  return typeof payload.error === 'string' ? payload.error : null;
}

/** Pega o texto da resposta do assistente, se houver. */
function responseText(payload: unknown): string | null {
  if (typeof payload !== 'object' || payload === null || !('reply' in payload)) return null;
  return typeof payload.reply === 'string' ? payload.reply : null;
}

// ---------------------------------------------------------------------------
// Sugestões de perguntas, de acordo com a página
// ---------------------------------------------------------------------------
type Suggestion = [icon: string, text: string];

function suggestionsFor(ctx: ChatContext): Suggestion[] {
  if (ctx.page === 'demo' && ctx.role) {
    const name = demoOf(ctx.role).name.toLowerCase();
    return [
      ['lightbulb', ctx.task ? 'Como faço a próxima tarefa?' : 'O que mais dá para testar aqui?'],
      ['help', `Para que serve a tela do ${name}?`],
      ['storefront', 'Como isso ajuda a minha loja?'],
    ];
  }
  if (ctx.page === 'demos') {
    return [
      ['flag', 'Por qual módulo eu começo a testar?'],
      ['compare_arrows', 'Qual a diferença entre elas?'],
      ['payments', 'Preciso pagar algo para testar?'],
    ];
  }
  return [
    ['storefront', 'O que é o Tá No Jeito?'],
    ['menu_book', 'Como funciona o fiado digital?'],
    ['chat', 'Como chega um pedido do WhatsApp?'],
  ];
}

/** Texto curto que mostra no topo do chat onde a pessoa está. */
function contextLabel(ctx: ChatContext): string {
  if (ctx.page === 'demo' && ctx.role) return `Painel de Teste Livre: ${demoOf(ctx.role).name}`;
  if (ctx.page === 'demos') return 'Escolhendo no Painel de Teste Livre';
  return 'Página de apresentação';
}

// ---------------------------------------------------------------------------
// Texto formatado: **negrito**, listas com "-" ou "1." e parágrafos
// (feito à mão, sem HTML vindo da IA, para não abrir brecha de segurança)
// ---------------------------------------------------------------------------
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.length > 4 && part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} className="font-semibold">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

function RichText({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let items: string[] = [];
  let ordered = false;

  // fecha a lista que estava sendo montada
  const flush = () => {
    if (!items.length) return;
    const lis = items.map((t, i) => <li key={i}>{inline(t)}</li>);
    blocks.push(
      ordered ? (
        <ol key={blocks.length} className="list-decimal space-y-1 pl-5">
          {lis}
        </ol>
      ) : (
        <ul key={blocks.length} className="list-disc space-y-1 pl-5 marker:text-brand-700">
          {lis}
        </ul>
      ),
    );
    items = [];
  };

  for (const line of text.split('\n')) {
    const m = line.match(/^\s*(?:[-•*]|(\d+)[.)])\s+(.*)$/);
    if (m) {
      const isOrdered = !!m[1];
      if (items.length && isOrdered !== ordered) flush();
      ordered = isOrdered;
      items.push(m[2]);
      continue;
    }
    flush();
    if (line.trim()) blocks.push(<p key={blocks.length}>{inline(line)}</p>);
  }
  flush();
  return <div className="space-y-2">{blocks}</div>;
}

/**
 * Descobre qual seção da apresentação está na tela agora (lê a página no momento do envio).
 * Só vale na página inicial; devolve o id da seção ou 'topo'.
 */
function visibleSection(): string | undefined {
  if (location.hash.replace(/^#\/?/, '') !== '') return undefined;
  const line = window.innerHeight * 0.4; // linha de leitura: 40% da altura da tela
  for (const id of ['como-funciona', 'beneficios', 'antes-e-depois']) {
    const r = document.getElementById(id)?.getBoundingClientRect();
    if (r && r.top <= line && r.bottom > line) return id;
  }
  return window.scrollY < 300 ? 'topo' : 'outra';
}

const hour = (at: number) => new Date(at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

/**
 * A atendente do chat (personagem: 22 anos, estagiária do Atendimento).
 * A foto fica em public/marilia.jpg; enquanto o arquivo não existir, aparecem as iniciais.
 */
const ATTENDANT = {
  name: 'Marília Vasconcelos',
  first: 'Marília',
  initials: 'MV',
  role: 'Estagiária · Atendimento',
  photo: `${import.meta.env.BASE_URL}marilia.jpg`,
};

/** Foto redonda da atendente (com as iniciais como reserva). */
function Avatar({ size = 'size-8', text = 'text-xs' }: { size?: string; text?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span
        aria-hidden="true"
        className={`${size} ${text} grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-brand-700 font-bold text-white ring-2 ring-white`}
      >
        {ATTENDANT.initials}
      </span>
    );
  }
  return (
    <img
      src={ATTENDANT.photo}
      alt=""
      onError={() => setFailed(true)}
      className={`${size} shrink-0 rounded-full bg-brand-50 object-cover ring-2 ring-white`}
    />
  );
}

// ---------------------------------------------------------------------------
// Componente principal
// ---------------------------------------------------------------------------
export function ChatWidget({ context }: { context: ChatContext }) {
  const [open, setOpen] = useState(false); // janela aberta ou fechada
  const [messages, setMessages] = useState<Message[]>([]); // histórico (só na memória: some ao recarregar a página)
  const [draft, setDraft] = useState(''); // texto sendo digitado
  const [busy, setBusy] = useState(false); // esperando a resposta
  const [error, setError] = useState<string | null>(null); // erro do último envio
  const [nudge, setNudge] = useState(false); // balão "Dúvidas? Pergunte aqui"
  const [size, setSize] = useState<Size>(loadSize); // tamanho e posição da janela
  const drag = useRef<{ dir: Dir; x: number; y: number; L: number; R: number; T: number; B: number } | null>(null);

  // guarda o tamanho escolhido
  useEffect(() => {
    writeStorage(SIZE_KEY, JSON.stringify(size));
  }, [size]);

  // se a janela do navegador encolher, o chat acompanha
  useEffect(() => {
    const onResize = () => setSize((s) => clampSize(s));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // tamanho pronto atual (se foi arrastado à mão, nenhum bate e o botão vai para o Pequeno)
  const presetIndex = SIZES.findIndex((p) => {
    const s = presetSize(p);
    return s.w === size.w && s.h === size.h;
  });
  const nextPreset = SIZES[(presetIndex + 1) % SIZES.length];
  const biggest = presetIndex === SIZES.length - 1;

  /** Começa a arrastar uma borda ou canto: guarda onde as quatro bordas da janela estão. */
  function startResize(e: ReactPointerEvent<HTMLButtonElement>, dir: Dir) {
    e.currentTarget.setPointerCapture(e.pointerId);
    const box = (e.currentTarget.closest('section') as HTMLElement).getBoundingClientRect();
    drag.current = { dir, x: e.clientX, y: e.clientY, L: box.left, R: box.right, T: box.top, B: box.bottom };
  }
  /** Move só as bordas da direção escolhida (w = esquerda, e = direita, n = topo, s = base). */
  function moveResize(e: ReactPointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let { L, R, T, B } = d;
    if (d.dir.includes('w')) L = clamp(d.L + dx, GAP, R - MIN_W);
    if (d.dir.includes('e')) R = clamp(d.R + dx, L + MIN_W, vw - GAP);
    if (d.dir.includes('n')) T = clamp(d.T + dy, GAP, B - MIN_H);
    if (d.dir.includes('s')) B = clamp(d.B + dy, T + MIN_H, vh - GAP);
    setSize(clampSize({ w: R - L, h: B - T, r: vw - R, b: vh - B }));
  }
  function endResize() {
    drag.current = null;
  }
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const suggestions = suggestionsFor(context);

  // rola até a última mensagem
  useEffect(() => {
    const el = listRef.current;
    if (open && el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages, open, busy, error]);

  // ao abrir: foco no campo; Esc fecha
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // convite discreto depois de alguns segundos (uma vez por sessão)
  useEffect(() => {
    if (readStorage(NUDGE_KEY)) return;
    const t = setTimeout(() => setNudge(true), 6000);
    return () => clearTimeout(t);
  }, []);

  // campo de texto cresce conforme o texto (até ~5 linhas)
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [draft, open]);

  function hideNudge() {
    setNudge(false);
    writeStorage(NUDGE_KEY, '1');
  }

  function toggle() {
    hideNudge();
    setOpen((v) => !v);
  }

  /** Envia uma mensagem e espera a resposta do assistente. */
  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;

    const userMsg: Message = { role: 'user', content, at: Date.now() };
    const history = [...messages, userMsg];
    setMessages(history);
    setDraft('');
    setError(null);
    setBusy(true);
    const startedAt = Date.now();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // o contexto é lido na hora do envio, então reflete onde a pessoa está agora
        body: JSON.stringify({ messages: trimHistory(history), context: { ...context, section: visibleSection() } }),
      });
      // 404 = site publicado sem o servidor do chat (ex.: GitHub Pages)
      if (response.status === 404) {
        throw new Error('O assistente só responde com o servidor local ligado (npm run dev).');
      }
      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        throw new Error('O servidor retornou uma resposta inválida.');
      }
      if (!response.ok) throw new Error(responseError(payload) ?? 'Não foi possível falar com o assistente.');

      const reply = responseText(payload);
      if (!reply) throw new Error('O assistente retornou uma resposta vazia.');
      // Ritmo calmo: os pontinhos de "digitando" ficam um tempo proporcional ao tamanho da resposta
      // (1,8 s + ~35 ms por letra, no máximo 5 s), contando o tempo que a IA já levou.
      const pace = Math.min(1800 + reply.length * 35, 5000);
      await new Promise((resolve) => setTimeout(resolve, Math.max(0, pace - (Date.now() - startedAt))));
      setMessages((cur) => [...cur, { role: 'assistant', content: reply, at: Date.now() }]);
    } catch (caught) {
      // a pergunta não foi respondida: sai da conversa e volta para o campo, pronta para reenviar
      setMessages((cur) => cur.filter((m) => m !== userMsg));
      setDraft((d) => (d.trim() ? d : content));
      setError(caught instanceof Error ? caught.message : 'Ocorreu um erro ao enviar sua mensagem.');
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // não recarrega a página
    void send(draft);
  }

  // Enter envia; Shift+Enter pula linha
  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void send(draft);
    }
  }

  function clear() {
    setMessages([]);
    setError(null);
    inputRef.current?.focus();
  }

  const empty = messages.length === 0;

  return (
    <>
      {/* Balão-convite acima do botão */}
      {nudge && !open && (
        <div className="chat-in fixed right-5 bottom-[5.5rem] z-[100] flex max-w-[16rem] items-start gap-2 rounded-3xl border border-stone-200 bg-white py-3 pr-2 pl-3.5 text-sm text-ink shadow-xl">
          <button type="button" onClick={toggle} className="flex cursor-pointer items-start gap-2.5 text-left">
            <Avatar size="size-9" />
            <span>
              <b className="block">Oi, sou a {ATTENDANT.first}!</b>
              <span className="text-stone-500">Ficou com alguma dúvida? Estou por aqui.</span>
            </span>
          </button>
          <button
            type="button"
            aria-label="Dispensar"
            onClick={hideNudge}
            className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-full text-stone-400 hover:bg-stone-100 hover:text-ink"
          >
            <Icon name="close" className="text-base" />
          </button>
        </div>
      )}

      {/* Botão redondo fixo: abre/fecha o chat */}
      <button
        type="button"
        aria-label={open ? 'Fechar atendimento' : `Falar com a ${ATTENDANT.first}`}
        aria-expanded={open}
        onClick={toggle}
        className={`fixed right-5 bottom-5 z-[100] grid size-14 cursor-pointer place-items-center rounded-full bg-ink text-brand-400 shadow-[0_12px_32px_-8px_rgba(14,20,17,.55)] ring-4 ring-white transition hover:-translate-y-0.5 hover:bg-stone-800 ${
          open ? 'max-sm:hidden' : ''
        }`}
      >
        {nudge && !open && <span className="absolute inset-0 animate-ping rounded-full bg-brand-500/40" />}
        <Icon name={open ? 'keyboard_arrow_down' : 'forum'} fill={!open} className="relative text-[26px]" />
      </button>

      {/* Janela do chat */}
      {open && (
        <section
          aria-label={`Atendimento com ${ATTENDANT.name}`}
          style={{ '--cw': `${size.w}px`, '--ch': `${size.h}px`, '--cr': `${size.r}px`, '--cb': `${size.b}px` } as CSSProperties}
          className="chat-in fixed sm:right-[var(--cr)] sm:bottom-[var(--cb)] z-[100] flex h-[min(var(--ch),calc(100dvh-1rem))] w-[min(var(--cw),calc(100vw-1rem))] flex-col overflow-hidden rounded-[32px] border border-stone-200 bg-stone-50 text-ink shadow-[0_32px_64px_-24px_rgba(14,20,17,.45)] max-sm:inset-2 max-sm:h-auto max-sm:w-auto"
        >
          {/* Alças para arrastar: 4 bordas e 4 cantos (só em telas maiores) */}
          {HANDLES.map(([dir, place, dot]) => (
            <button
              key={dir}
              type="button"
              tabIndex={-1}
              aria-label="Arraste para mudar o tamanho do chat"
              title="Arraste para mudar o tamanho (duplo clique volta ao padrão)"
              onPointerDown={(e) => startResize(e, dir)}
              onPointerMove={moveResize}
              onPointerUp={endResize}
              onPointerCancel={endResize}
              onDoubleClick={() => setSize(presetSize(SIZES[1]))}
              className={`absolute z-20 grid touch-none place-items-center max-sm:hidden ${place}`}
            >
              {dot && <span className={`size-1.5 rounded-full ${dot}`} />}
            </button>
          ))}
          {/* Cabeçalho: cartão arredondado com gradiente que se move com o tempo (ver .chat-hero no CSS) */}
          <header className="chat-hero relative m-2 mb-0 overflow-hidden rounded-[24px] px-4 pt-4 pb-3.5 text-white shadow-[0_12px_24px_-16px_rgba(14,20,17,.7)]">
            {/* manchas de luz que flutuam por trás do texto */}
            <span className="chat-blob chat-blob-a" />
            <span className="chat-blob chat-blob-b" />
            <span className="chat-blob chat-blob-c" />
            <div className="relative flex items-center gap-3">
              <span className="relative">
                <Avatar size="size-11" text="text-sm" />
                <span className="absolute -right-0.5 -bottom-0.5 size-3.5 rounded-full bg-brand-400 ring-2 ring-white/90" />
              </span>
              <div className="min-w-0 flex-1 leading-tight">
                <b className="block text-[15px]">{ATTENDANT.name}</b>
                <span className="text-xs text-white/75">{ATTENDANT.role} · online agora</span>
              </div>
              {/* Botão de tamanho: alterna Pequeno → Médio → Grande */}
              <button
                type="button"
                aria-label={`Mudar o tamanho do chat para ${nextPreset.label}`}
                title={`Tamanho: ${presetIndex >= 0 ? SIZES[presetIndex].label : "Personalizado"}. Clique para ${nextPreset.label} ou arraste as bordas`}
                onClick={() => setSize(presetSize(nextPreset))}
                className="grid size-9 cursor-pointer place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white max-sm:hidden"
              >
                <Icon name={biggest ? 'close_fullscreen' : 'open_in_full'} className="text-xl" />
              </button>
              {!empty && (
                <button
                  type="button"
                  aria-label="Começar nova conversa"
                  title="Nova conversa"
                  onClick={clear}
                  className="grid size-9 cursor-pointer place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
                >
                  <Icon name="edit_square" className="text-xl" />
                </button>
              )}
              <button
                type="button"
                aria-label="Fechar conversa"
                onClick={() => setOpen(false)}
                className="grid size-9 cursor-pointer place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
              >
                <Icon name="close" className="text-xl" />
              </button>
            </div>
            <div className="relative mt-3 flex items-center justify-between gap-3">
              {/* Onde a pessoa está: a IA também recebe essa informação */}
              <div className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-sm">
                <Icon name="location_on" fill className="text-sm text-brand-400" />
                <span className="truncate">{contextLabel(context)}</span>
              </div>
              {/* Logo da empresa */}
              <img
                src={LOGO}
                alt="Tá No Jeito"
                className="size-8 shrink-0 rounded-[10px] shadow-[0_4px_12px_-4px_rgba(0,0,0,.6)] ring-1 ring-white/25"
              />
            </div>
          </header>

          {/* Mensagens */}
          <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-5" role="log" aria-live="polite">
            {empty ? (
              /* Boas-vindas + sugestões */
              <div className="msg-in">
                <div className="flex flex-col items-center text-center">
                  <Avatar size="size-16" text="text-lg" />
                  <b className="mt-3 text-lg">Oi! Eu sou a {ATTENDANT.first} 👋</b>
                  <p className="mt-1 max-w-[18rem] text-sm text-stone-500">
                    Tenho 22 anos e sou estagiária do Atendimento do Tá No Jeito. Em que posso te ajudar?
                  </p>
                </div>
                <div className="mt-6 space-y-2">
                  {suggestions.map(([icon, text]) => (
                    <button
                      key={text}
                      type="button"
                      onClick={() => void send(text)}
                      className="group flex w-full cursor-pointer items-center gap-3 rounded-3xl border border-stone-200 bg-white px-3.5 py-3 text-left text-sm font-medium transition hover:border-brand-200 hover:bg-brand-50"
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 group-hover:bg-white">
                        <Icon name={icon} className="text-lg" />
                      </span>
                      <span className="flex-1">{text}</span>
                      <Icon name="arrow_forward" className="text-base text-stone-400 group-hover:text-brand-700" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((m, i) =>
                  m.role === 'user' ? (
                    /* Mensagem do visitante: à direita, verde */
                    <div key={i} className="msg-in flex flex-col items-end">
                      <p className="max-w-[85%] rounded-3xl rounded-br-lg bg-brand-500 px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap text-ink">
                        {m.content}
                      </p>
                      <span className="mt-1 text-[10px] text-stone-400">{hour(m.at)}</span>
                    </div>
                  ) : (
                    /* Resposta do assistente: à esquerda, com avatar */
                    <div key={i} className="msg-in flex items-end gap-2">
                      <Avatar size="size-7" />
                      <div className="flex max-w-[85%] flex-col items-start">
                        <div className="rounded-3xl rounded-bl-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed shadow-sm">
                          <RichText text={m.content} />
                        </div>
                        <span className="mt-1 text-[10px] text-stone-400">{hour(m.at)}</span>
                      </div>
                    </div>
                  ),
                )}
              </div>
            )}

            {/* "Digitando..." com três pontinhos */}
            {busy && (
              <div className="msg-in mt-4 flex items-end gap-2" role="status" aria-label={`${ATTENDANT.first} está digitando`}>
                <Avatar size="size-7" />
                <span className="flex gap-1 rounded-3xl rounded-bl-lg border border-stone-200 bg-white px-4 py-3.5 text-stone-400 shadow-sm">
                  <span className="chat-dot" />
                  <span className="chat-dot" />
                  <span className="chat-dot" />
                </span>
              </div>
            )}

            {/* Erro, com atalho para tentar de novo */}
            {error && (
              <div
                className="msg-in mt-4 flex items-start gap-2.5 rounded-3xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
                role="alert"
              >
                <Icon name="error" className="mt-px text-lg" />
                <div className="flex-1">
                  <p>{error}</p>
                  {draft.trim() && (
                    <button
                      type="button"
                      onClick={() => void send(draft)}
                      className="mt-1.5 cursor-pointer font-semibold underline underline-offset-2"
                    >
                      Tentar de novo
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sugestões rápidas durante a conversa */}
          {!empty && !busy && (
            <div className="flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
              {suggestions.map(([icon, text]) => (
                <button
                  key={text}
                  type="button"
                  onClick={() => void send(text)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-600 transition hover:border-brand-200 hover:text-ink"
                >
                  <Icon name={icon} className="text-sm text-brand-700" />
                  {text}
                </button>
              ))}
            </div>
          )}

          {/* Campo de digitação */}
          <form onSubmit={onSubmit} className="px-3 pt-2 pb-3">
            {/* "pílula" branca flutuante, com brilho verde quando está em foco */}
            <div className="flex items-end gap-1.5 rounded-[30px] bg-white p-1.5 pl-5 shadow-[0_8px_24px_-12px_rgba(14,20,17,.3)] ring-1 ring-stone-200 transition focus-within:shadow-[0_10px_30px_-10px_rgba(118,186,27,.6)] focus-within:ring-2 focus-within:ring-brand-500">
              <textarea
                ref={inputRef}
                rows={1}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={onKeyDown}
                maxLength={MAX_LEN}
                aria-label="Sua mensagem"
                placeholder="Escreva aqui sua dúvida…"
                className="m-0 block max-h-[120px] min-h-0 min-w-0 flex-1 resize-none appearance-none rounded-none border-0 bg-transparent px-0 py-2.5 font-sans text-[15px] leading-snug text-ink shadow-none outline-none [scrollbar-width:none] placeholder:text-stone-400 [&::-webkit-scrollbar]:hidden"
              />
              {/* botão de enviar: bolinha verde em degradê; apagada quando não há o que enviar */}
              <button
                type="submit"
                disabled={busy || !draft.trim()}
                aria-label="Enviar mensagem"
                className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-gradient-to-br from-brand-400 to-brand-500 text-ink shadow-[0_6px_14px_-4px_rgba(118,186,27,.8)] transition hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:from-stone-100 disabled:to-stone-100 disabled:text-stone-300 disabled:shadow-none disabled:hover:scale-100"
              >
                <Icon name="arrow_upward" className="text-[22px]" />
              </button>
            </div>
            <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-[11px] text-stone-400">
              <Icon name="auto_awesome" className="text-[13px] text-brand-700" />
              <span>Atendimento com IA: pode errar. Não envie dados pessoais.</span>
              {draft.length > MAX_LEN - 300 && (
                <span className="font-medium text-stone-500">
                  · {draft.length}/{MAX_LEN}
                </span>
              )}
            </p>
          </form>
        </section>
      )}
    </>
  );
}
