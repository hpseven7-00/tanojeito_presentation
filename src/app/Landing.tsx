/**
 * PÁGINA INICIAL / APRESENTAÇÃO (#/)
 *
 * Página de vendas do produto. Seções, de cima para baixo:
 *   1. Herói (título grande + painel ilustrativo)
 *   2. Como funciona (o caminho do pedido em 5 passos)
 *   3. Benefícios (abas: dono, cliente, entregador...)
 *   4. Antes e depois (caderno × sistema)
 *   5. Confiança (LGPD, registro, suporte)
 *   6. Chamada final + rodapé
 * Os textos ficam em content.ts.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AUDIENCES, COMPARE, FLOW, TOOLS, TRUST } from './content';
import { Icon } from './Icon';
import { href } from './route';
import { LOGO, scrollToId, SiteHeader } from './SiteHeader';

/** Botão verde "Fazer a demonstração" (leva para #/demo). `big` = versão maior. */
function CtaButton({ big }: { big?: boolean }) {
  return (
    <a
      href={href.demos}
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 font-bold text-ink no-underline shadow-[0_8px_24px_-8px_rgba(118,186,27,.7)] transition hover:-translate-y-0.5 hover:bg-brand-400 ${
        big ? 'px-7 py-4 text-base' : 'px-6 py-3.5 text-[15px]'
      }`}
    >
      <Icon name="play_arrow" fill className="text-xl" />
      Fazer a demonstração
    </a>
  );
}

/** Texto pequeno em verde e maiúsculas que fica acima dos títulos das seções. */
function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="mb-3 text-xs font-bold uppercase tracking-[.14em] text-brand-700">{children}</p>;
}

// ---------------------------------------------------------------------------
// ANIMAÇÃO DE INTRODUÇÃO (roda ao abrir a página; o botão de repetir roda de novo)
// Linha do tempo, em milissegundos:
//      0  aparece um celular com a logo e o botão "Começar"
//    600  uma mão chega e toca no botão (toque em ~1450)
//   1750  o painel SAI do celular (o celular some) e os números começam a crescer
//   2250  as barras do gráfico sobem, uma a uma, do vermelho ao verde; a seta de alta é desenhada
//   3650  aparece o alerta de validade
//   4750  cai o PIX (e as vendas sobem mais um pouco)
//   5550  o entregador sai para a entrega
//   6950  o cliente avalia a entrega: feliz, cinco estrelas
// Os números vêm do relógio abaixo; o resto é feito em CSS (classes .hero-* em index.css).
// ---------------------------------------------------------------------------
const AT = { tap: 1450, panel: 1750, bars: 2250, alert: 3650, pix: 4750, ride: 5550, happy: 6950 };
const INTRO_END = 8500; // duração total

/** Curva "começa rápido e freia": 0 → 1. */
const ease = (x: number) => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);
/** Quem pediu "reduzir movimento" no sistema vê o painel já pronto, sem celular nem mão. */
const prefersReduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const delay = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });

/** Relógio da animação: devolve quantos milissegundos se passaram (reinicia quando `run` muda). */
function useIntroClock(run: number): number {
  const [t, setT] = useState(() => (prefersReduced() ? INTRO_END : 0));
  useEffect(() => {
    if (prefersReduced()) {
      setT(INTRO_END);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const elapsed = Math.min(now - start, INTRO_END);
      setT(elapsed);
      if (elapsed < INTRO_END) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);
  return t;
}

/** O celular do começo: logo, nome e o botão "Começar" que a mão vai tocar. */
function IntroPhone() {
  return (
    <div className="pointer-events-none absolute inset-0 z-30 grid place-items-center" aria-hidden="true">
      {/* anel de luz que se abre quando o painel sai do celular */}
      <span className="hero-burst absolute size-60 rounded-full border-2 border-brand-500" style={delay(AT.panel)} />
      <div className="hero-phone relative h-[400px] w-[200px] rounded-[38px] bg-ink p-2 shadow-[0_40px_80px_-30px_rgba(14,20,17,.7)] ring-1 ring-black/60">
        <div className="relative flex h-full flex-col items-center justify-center gap-5 overflow-hidden rounded-[30px] bg-gradient-to-b from-[#16361f] to-ink text-white">
          <span className="absolute top-2.5 h-4 w-16 rounded-full bg-black" />
          <img
            src={LOGO}
            alt=""
            className="size-20 rounded-[22px] shadow-[0_12px_30px_-10px_rgba(118,186,27,.8)] ring-1 ring-white/15"
          />
          <div className="text-center leading-tight">
            <b className="block text-lg">Tá No Jeito</b>
            <span className="text-xs text-white/60">O sistema do seu mercado</span>
          </div>
          <span className="hero-btn rounded-full bg-brand-500 px-8 py-3 text-sm font-bold text-ink" style={delay(AT.tap)}>
            Começar
          </span>
        </div>
        {/* a mão: chega por baixo, toca no botão e se afasta */}
        <span
          className="hero-hand absolute top-[66%] left-1/2 -translate-x-1/2 text-[54px] leading-none drop-shadow-[0_6px_8px_rgba(0,0,0,.45)]"
          style={delay(600)}
        >
          👆
        </span>
      </div>
    </div>
  );
}

/** Painel ilustrativo do herói: um resumo do que o dono vê, com animação de introdução. */
function HeroMock() {
  // Alturas (em %) das barrinhas do gráfico de vendas (a última fica destacada).
  const bars = [30, 52, 64, 72, 50, 38, 58, 76, 88, 100];
  const [run, setRun] = useState(0);
  const [showPhone] = useState(() => !prefersReduced());
  const t = useIntroClock(run);

  // Números que crescem a partir do painel sair do celular. Terminam em:
  // R$ 48.965 de vendas, +38% na semana, 1.286 pedidos online (742 pelo app + 544 pelo WhatsApp).
  const n = t - AT.panel;
  const sales = Math.round(48918 * ease((n - 300) / 2400) + 47 * ease((t - AT.pix) / 600));
  const pct = Math.round(38 * ease((n - 500) / 2000));
  const orders = Math.round(1286 * ease((n - 500) / 2400));
  const app = Math.round(742 * ease((n - 500) / 2400));
  const wpp = Math.round(544 * ease((n - 500) / 2400));
  const nf = (v: number) => v.toLocaleString('pt-BR');

  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="absolute -inset-6 -z-10 rounded-[40px] bg-gradient-to-br from-brand-50 via-white to-brand-50" />
      {/* tudo que anima fica aqui dentro; trocar a "key" reinicia as animações */}
      <div key={run}>
        {showPhone && <IntroPhone />}
        <div
          className="hero-emerge rounded-3xl border border-stone-200 bg-white p-5 shadow-[0_30px_60px_-30px_rgba(14,20,17,.35)]"
          style={delay(AT.panel)}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-stone-500">Mercearia do Bairro</p>
              <p className="font-bold">Hoje</p>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-900">
                <span className="hero-live size-1.5 rounded-full bg-brand-500" /> Caixa aberto
              </span>
              <button
                type="button"
                aria-label="Ver a animação de novo"
                title="Repetir animação"
                onClick={() => setRun((r) => r + 1)}
                className="grid size-7 cursor-pointer place-items-center rounded-full text-stone-400 transition hover:bg-stone-100 hover:text-ink"
              >
                <Icon name="replay" className="text-base" />
              </button>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="relative rounded-2xl bg-ink p-4 text-white">
              {/* seta para cima: as vendas estão subindo */}
              <span className="hero-pop absolute top-3 right-3" style={delay(AT.bars)}>
                <span className="hero-bob grid size-8 place-items-center rounded-full bg-brand-500 text-ink">
                  <Icon name="arrow_upward" className="text-xl" />
                </span>
              </span>
              <p className="text-xs text-white/60">Vendas hoje</p>
              <p className="mt-1 text-2xl font-extrabold tracking-tight tabular-nums">R$ {nf(sales)}</p>
              <p className="mt-1 text-xs tabular-nums text-brand-400">↑ {pct}% na semana</p>
            </div>
            <div className="rounded-2xl border border-stone-200 p-4">
              <p className="text-xs text-stone-500">Pedidos online</p>
              <p className="mt-1 text-2xl font-extrabold tracking-tight tabular-nums">{nf(orders)}</p>
              <p className="mt-1 text-xs tabular-nums text-stone-500">
                {nf(app)} app · {nf(wpp)} WhatsApp
              </p>
            </div>
          </div>
          {/* gráfico: cada barra sobe do vermelho, passa pelo amarelo e chega ao verde */}
          <div className="relative mt-3 flex h-24 items-end gap-1.5 rounded-2xl border border-stone-200 p-3">
            {bars.map((h, i) => (
              <span
                key={i}
                className="hero-bar flex-1 rounded-md"
                style={
                  {
                    '--h': `${h}%`,
                    '--end': i === bars.length - 1 ? '#76ba1b' : '#acdf87',
                    animationDelay: `${AT.bars + i * 120}ms`,
                  } as CSSProperties
                }
              />
            ))}
            {/* linha de tendência subindo, com ponta de seta no fim */}
            <svg
              className="pointer-events-none absolute inset-3 size-[calc(100%-1.5rem)]"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M2 92 L18 70 L32 78 L50 44 L64 54 L82 22 L94 10"
                pathLength={1}
                fill="none"
                stroke="#14532d"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                className="hero-draw"
                style={delay(AT.bars + 700)}
              />
            </svg>
            <span
              className="hero-pop absolute top-2 right-1.5 grid size-7 place-items-center rounded-full bg-[#14532d] text-white shadow-md"
              style={delay(AT.bars + 2000)}
            >
              <Icon name="arrow_upward" className="rotate-45 text-lg" />
            </span>
          </div>
          <div
            className="hero-rise mt-3 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-3"
            style={delay(AT.alert)}
          >
            <Icon name="alarm" className="text-xl text-amber-700" />
            <div className="flex-1 text-sm">
              <b className="block">Iogurte vence em 2 dias</b>
              <span className="text-xs text-stone-600">12 unidades · lote 112</span>
            </div>
            <span className="rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-white">Criar promoção</span>
          </div>
        </div>

        {/* "Notificações" flutuando ao redor do painel (só em telas maiores) */}
        {/* 1) o PIX cai de cima */}
        <div
          className="hero-drop absolute -left-8 bottom-28 hidden items-center gap-2 rounded-2xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold shadow-lg sm:flex"
          style={delay(AT.pix)}
        >
          <span className="grid size-7 place-items-center rounded-full bg-brand-50 text-brand-700">
            <Icon name="qr_code_2" className="text-base" />
          </span>
          PIX recebido · R$ 46,62
        </div>
        {/* 2) o entregador chega de moto e o aviso aparece */}
        <div
          className="hero-fade absolute -right-5 -bottom-5 hidden items-center gap-2 rounded-2xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold shadow-lg sm:flex"
          style={delay(AT.ride - 200)}
        >
          <span
            className="hero-ride grid size-7 place-items-center rounded-full bg-brand-50 text-brand-700"
            style={delay(AT.ride)}
          >
            <Icon name="two_wheeler" className="text-base" />
          </span>
          <span className="hero-fade" style={delay(AT.ride + 900)}>
            Pedido #5102 saiu para entrega
          </span>
        </div>
        {/* 3) o cliente recebe e avalia: feliz, cinco estrelas */}
        <div
          className="hero-pop absolute -bottom-9 -left-6 hidden items-center gap-2.5 rounded-2xl border border-stone-200 bg-white py-2 pr-4 pl-2.5 shadow-lg sm:flex"
          style={delay(AT.happy)}
        >
          <span
            className="hero-pop grid size-9 place-items-center rounded-full bg-amber-50 text-xl"
            style={delay(AT.happy + 150)}
          >
            😄
          </span>
          <div className="leading-tight">
            <p className="text-xs font-semibold">Chegou rapidinho!</p>
            <div className="mt-0.5 flex">
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className="icon icon-fill hero-star text-sm text-amber-400"
                  style={delay(AT.happy + 400 + i * 130)}
                >
                  star
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// "VÁRIAS FERRAMENTAS → UM SÓ SISTEMA" (animação ao chegar nesta parte da página)
// Os próprios chips da linha "Substitui:" é que se movem (sem cópia, sem corte):
//      0  saem espalhados pela área
//    900  voam para o centro, um atrás do outro
//   1700  a logo do Tá No Jeito nasce no centro
//   3000  a logo some e os chips se redistribuem na ordem, na fileira de sempre
//   4700  a área recolhe e aparecem "Substitui:", a seta e "Um só sistema"
// ---------------------------------------------------------------------------
const MERGE_END = 4700;
/** Altura da área enquanto a animação roda. */
const STAGE_H = 240;
/** Ícone de cada ferramenta (na mesma ordem de TOOLS em content.ts). */
const TOOL_ICONS = ['point_of_sale', 'table_chart', 'menu_book', 'chat', 'two_wheeler', 'bar_chart'];
/** Onde cada ferramenta começa: fração da largura / da altura, a partir do centro. */
const TOOL_SPOTS: [number, number][] = [
  [-0.34, -0.3],
  [0, -0.38],
  [0.34, -0.3],
  [-0.34, 0.3],
  [0, 0.38],
  [0.34, 0.3],
];

/** Deslocamentos (px) de cada chip: até o centro (cx, cy) e até o ponto de partida (sx, sy). */
type ChipGeo = { cx: number; cy: number; sx: number; sy: number };

function ToolsMerge() {
  const [enabled] = useState(() => !prefersReduced());
  const [phase, setPhase] = useState<'wait' | 'play' | 'done'>(enabled ? 'wait' : 'done');
  const [rowH, setRowH] = useState<number>();
  const [geo, setGeo] = useState<ChipGeo[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const chips = useRef<(HTMLSpanElement | null)[]>([]);

  /** Mede onde cada chip está na fileira e quanto precisa andar até o centro. */
  const measure = () => {
    const r = row.current?.getBoundingClientRect();
    if (!r) return;
    setRowH(r.height);
    setGeo(
      chips.current.map((el, i) => {
        const b = el!.getBoundingClientRect();
        const cx = r.left + r.width / 2 - (b.left + b.width / 2);
        const cy = r.top + r.height / 2 - (b.top + b.height / 2);
        const [fx, fy] = TOOL_SPOTS[i % TOOL_SPOTS.length];
        // o chip nunca sai da área (senão o nome seria cortado nas bordas)
        const maxX = Math.max(0, r.width / 2 - b.width / 2 - 6);
        const sx = cx + Math.max(-maxX, Math.min(maxX, fx * r.width));
        return { cx, cy, sx, sy: cy + fy * STAGE_H };
      }),
    );
  };

  // acompanha a altura natural da fileira (muda quando os ícones/fontes carregam
  // ou a janela é redimensionada); a área recolhe até ela sem cortar os nomes
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setRowH(el.getBoundingClientRect().height));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // espera a pessoa chegar nesta parte da página para começar
  useEffect(() => {
    const el = box.current;
    if (phase !== 'wait' || !el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          measure();
          setPhase('play');
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [phase]);

  // no fim da animação a área recolhe e o resto da linha aparece
  useEffect(() => {
    if (phase !== 'play') return;
    const id = setTimeout(() => setPhase('done'), MERGE_END);
    return () => clearTimeout(id);
  }, [phase]);

  const playing = phase === 'play';
  const done = phase === 'done';

  return (
    <div
      ref={box}
      className="relative -mx-3 mt-8 flex items-center overflow-hidden px-3 transition-[height] duration-700 ease-out"
      style={{ height: playing ? STAGE_H : rowH }}
    >
      <div ref={row} className="flex w-full flex-wrap items-center gap-2 py-2 lg:flex-nowrap">
        <span className={`shrink-0 text-sm font-semibold whitespace-nowrap text-stone-500 transition-opacity duration-700 ${done ? 'opacity-100' : 'opacity-0'}`}>
          Substitui:
        </span>
        {TOOLS.map((tool, i) => {
          const g = geo[i];
          return (
            <span
              key={tool}
              ref={(el) => {
                chips.current[i] = el;
              }}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border border-stone-200 bg-white px-2.5 py-1.5 text-[13px] font-medium whitespace-nowrap text-stone-600 shadow-sm ${
                playing && g ? 'merge-chip' : phase === 'wait' ? 'opacity-0' : ''
              }`}
              style={
                playing && g
                  ? ({
                      '--cx': `${g.cx}px`,
                      '--cy': `${g.cy}px`,
                      '--sx': `${g.sx}px`,
                      '--sy': `${g.sy}px`,
                      '--d1': `${i * 90}ms`,
                      '--d2': `${900 + i * 60}ms`,
                      '--d3': `${3000 + i * 70}ms`,
                    } as CSSProperties)
                  : undefined
              }
            >
              <Icon name={TOOL_ICONS[i % TOOL_ICONS.length]} className="text-base text-brand-700" />
              {/* o risco só aparece no fim: "isso o sistema substitui" */}
              <span className={`line-through transition-colors duration-700 ${done ? 'decoration-stone-400' : 'decoration-transparent'}`}>
                {tool}
              </span>
            </span>
          );
        })}
        <span className={`flex shrink-0 items-center gap-2 whitespace-nowrap transition-opacity duration-700 ${done ? 'opacity-100' : 'opacity-0'}`}>
          <Icon name="arrow_forward" className="text-xl text-stone-400" />
          <span className="rounded-full bg-ink px-3.5 py-1.5 text-sm font-semibold text-white">Um só sistema</span>
          {enabled && done && (
            <button
              type="button"
              aria-label="Ver a animação de novo"
              title="Ver a animação de novo"
              onClick={() => {
                measure();
                setPhase('play');
              }}
              className="grid size-8 cursor-pointer place-items-center rounded-full text-stone-400 transition hover:bg-stone-100 hover:text-ink"
            >
              <Icon name="replay" className="text-lg" />
            </button>
          )}
        </span>
      </div>

      {/* logo no centro, só durante a animação */}
      {playing && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3">
          <span className="hero-burst absolute top-1/2 left-1/2 size-40 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand-500" style={delay(1700)} />
          <img
            src={LOGO}
            alt=""
            className="merge-logo size-24 rounded-[28px] shadow-[0_20px_50px_-12px_rgba(118,186,27,.8)] ring-1 ring-black/10"
            style={delay(1700)}
          />
          <div className="merge-text text-center leading-tight" style={delay(2200)}>
            <b className="block text-xl">Tá No Jeito</b>
            <span className="text-sm text-stone-500">um só sistema para tudo</span>
          </div>
        </div>
      )}
    </div>
  );
}

/** Moldura padrão de uma seção: espaçamento e largura máxima. `id` serve para os links rolarem até ela. */
function Section({ id, children, className = '' }: { id?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`scroll-mt-20 px-5 py-20 sm:py-24 ${className}`}>
      <div className="mx-auto max-w-6xl">{children}</div>
    </section>
  );
}

export function Landing() {
  // Aba selecionada na seção "Benefícios" (começa na primeira: Dono).
  const [aud, setAud] = useState(AUDIENCES[0].key);
  const cur = AUDIENCES.find((a) => a.key === aud)!;

  return (
    <div className="min-h-screen bg-white text-ink">
      <SiteHeader page="home" />

      {/* herói */}
      <section className="relative overflow-hidden px-5 pt-14 pb-20 sm:pt-20">
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[520px] bg-[radial-gradient(60%_60%_at_70%_0%,rgba(118,186,27,.14),transparent_70%)]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-900">
              <Icon name="storefront" className="text-base" />
              Sistema para mercados e comércios de bairro
            </span>
            <h1 className="mt-6 mb-0 text-[clamp(40px,6vw,64px)] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance">
              O sistema do seu mercado, <span className="text-brand-700">no jeito certo.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-stone-600">
              Caixa, estoque, fiado, pedidos pelo app e pelo WhatsApp e entregas. Tudo num só sistema, do balcão à porta do
              cliente.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <CtaButton />
              <button
                type="button"
                onClick={() => scrollToId('como-funciona')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-stone-300 px-6 py-3.5 text-[15px] font-semibold text-ink transition hover:border-stone-400 hover:bg-stone-50"
              >
                Como funciona
                <Icon name="arrow_downward" className="text-lg" />
              </button>
            </div>
            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-stone-600">
              {['Sem instalar nada para testar', 'Leva 3 a 5 minutos', 'Nenhum pagamento é feito'].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <Icon name="check_circle" fill className="text-lg text-brand-500" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <HeroMock />
        </div>
      </section>

      {/* como funciona */}
      <Section id="como-funciona" className="bg-stone-50">
        <div className="max-w-2xl">
          <Eyebrow>Como funciona</Eyebrow>
          <h2 className="m-0 text-4xl font-extrabold tracking-tight text-balance">Um pedido, cinco telas, nenhum caderno.</h2>
          <p className="mt-4 text-lg text-stone-600">
            Cada pessoa da loja tem a sua tela. O pedido passa de uma para outra sozinho, sem anotação e sem grito no
            corredor.
          </p>
        </div>
        <ol className="mt-12 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-5">
          {FLOW.map(([ic, t, d], i) => (
            <li key={t} className="relative rounded-2xl border border-stone-200 bg-white p-5">
              <span className="text-xs font-bold text-stone-400">0{i + 1}</span>
              <span className="mt-3 grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <Icon name={ic} className="text-2xl" />
              </span>
              <b className="mt-4 block">{t}</b>
              <span className="text-sm text-stone-500">{d}</span>
            </li>
          ))}
        </ol>
      </Section>

      {/* benefícios */}
      <Section id="beneficios">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <Eyebrow>Benefícios</Eyebrow>
            <h2 className="m-0 text-4xl font-extrabold tracking-tight text-balance">Bom para quem vende, compra e trabalha.</h2>
          </div>
          {/* Abas para trocar o público (Dono, Cliente...) */}
          <div role="tablist" className="flex flex-wrap gap-1 rounded-full border border-stone-200 bg-stone-50 p-1">
            {AUDIENCES.map((a) => (
              <button
                key={a.key}
                role="tab"
                aria-selected={a.key === aud}
                onClick={() => setAud(a.key)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  a.key === aud ? 'bg-white text-ink shadow-sm' : 'text-stone-500 hover:text-ink'
                }`}
              >
                <Icon name={a.icon} className="text-lg" />
                {a.label}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-8 max-w-2xl text-lg text-stone-600">{cur.title}</p>
        <div key={cur.key} className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cur.items.map(([ic, t, d]) => (
            <div key={t} className="rounded-2xl border border-stone-200 p-6 transition hover:border-brand-200 hover:shadow-sm">
              <span className="grid size-10 place-items-center rounded-xl bg-ink text-brand-400">
                <Icon name={ic} className="text-xl" />
              </span>
              <b className="mt-4 block text-[17px]">{t}</b>
              <p className="mt-1.5 mb-0 text-sm leading-relaxed text-stone-600">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* antes e depois */}
      <Section id="antes-e-depois" className="bg-stone-50">
        <div className="max-w-2xl">
          <Eyebrow>Antes e depois</Eyebrow>
          <h2 className="m-0 text-4xl font-extrabold tracking-tight text-balance">Do caderno para o sistema.</h2>
        </div>
        <div className="mt-10 overflow-hidden rounded-3xl border border-stone-200 bg-white">
          <div className="grid grid-cols-2 border-b border-stone-200 text-sm font-bold">
            <div className="flex items-center gap-2 px-5 py-4 text-stone-500 sm:px-7">
              <Icon name="close" className="text-lg" /> Hoje
            </div>
            <div className="flex items-center gap-2 bg-brand-50 px-5 py-4 text-brand-900 sm:px-7">
              <Icon name="check" className="text-lg" /> Com o Tá No Jeito
            </div>
          </div>
          {COMPARE.map(([a, b]) => (
            <div key={a} className="grid grid-cols-2 border-b border-stone-100 text-[15px] last:border-0">
              <div className="px-5 py-4 text-stone-500 sm:px-7">{a}</div>
              <div className="bg-brand-50/40 px-5 py-4 font-medium sm:px-7">{b}</div>
            </div>
          ))}
        </div>
        <ToolsMerge />
      </Section>

      {/* confiança */}
      <Section>
        <div className="grid gap-4 md:grid-cols-3">
          {TRUST.map(([ic, t, d]) => (
            <div key={t} className="flex gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <Icon name={ic} className="text-2xl" />
              </span>
              <div>
                <b className="block">{t}</b>
                <p className="mt-1 mb-0 text-sm leading-relaxed text-stone-600">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* chamada final */}
      <section className="px-5 pb-20">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-ink px-8 py-14 text-center text-white sm:px-16">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_80%_at_50%_0%,rgba(118,186,27,.35),transparent_70%)]" />
          <div className="relative">
            <h2 className="m-0 text-[clamp(30px,4vw,44px)] font-extrabold tracking-tight text-balance">
              Veja funcionando em <span className="text-brand-400">poucos minutos</span>.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-white/70">
              Escolha uma tela, a do dono, do caixa, do entregador ou do cliente, e faça as tarefas como se fosse de
              verdade.
            </p>
            <div className="mt-8">
              <CtaButton big />
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

/** Rodapé com o logo e o aviso de que os dados são fictícios (usado também na escolha de demos). */
export function SiteFooter() {
  return (
    <footer className="border-t border-stone-200 px-5 py-8">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 text-sm text-stone-500">
        <span className="flex items-center gap-2">
          <img src={LOGO} alt="" className="size-6 rounded-md" />
          <b className="text-ink">Tá No Jeito</b>
        </span>
        <span>Lojas, preços, pessoas e pagamentos da demonstração são fictícios.</span>
      </div>
    </footer>
  );
}
