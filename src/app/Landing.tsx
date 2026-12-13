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
import { useState } from 'react';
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

/** Painel ilustrativo do herói: um resumo do que o dono vê. */
function HeroMock() {
  // Alturas (em %) das barrinhas do gráfico de vendas (a última fica destacada).
  const bars = [30, 52, 64, 72, 50, 38, 58, 76, 88, 100];
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="absolute -inset-6 -z-10 rounded-[40px] bg-gradient-to-br from-brand-50 via-white to-brand-50" />
      <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-[0_30px_60px_-30px_rgba(14,20,17,.35)]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-stone-500">Mercearia do Bairro</p>
            <p className="font-bold">Hoje</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-900">
            <span className="size-1.5 rounded-full bg-brand-500" /> Caixa aberto
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-ink p-4 text-white">
            <p className="text-xs text-white/60">Vendas hoje</p>
            <p className="mt-1 text-2xl font-extrabold tracking-tight">R$ 8.965</p>
            <p className="mt-1 text-xs text-brand-400">↑ 12% na semana</p>
          </div>
          <div className="rounded-2xl border border-stone-200 p-4">
            <p className="text-xs text-stone-500">Pedidos online</p>
            <p className="mt-1 text-2xl font-extrabold tracking-tight">86</p>
            <p className="mt-1 text-xs text-stone-500">54 app · 32 WhatsApp</p>
          </div>
        </div>
        <div className="mt-3 flex h-24 items-end gap-1.5 rounded-2xl border border-stone-200 p-3">
          {bars.map((h, i) => (
            <span
              key={i}
              className={`flex-1 rounded-md ${i === bars.length - 1 ? 'bg-brand-500' : 'bg-brand-200'}`}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-3">
          <Icon name="alarm" className="text-xl text-amber-700" />
          <div className="flex-1 text-sm">
            <b className="block">Iogurte vence em 2 dias</b>
            <span className="text-xs text-stone-600">12 unidades · lote 112</span>
          </div>
          <span className="rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-white">Criar promoção</span>
        </div>
      </div>
      {/* "Notificações" flutuando ao redor do painel (só em telas maiores) */}
      <div className="absolute -left-8 bottom-28 hidden items-center gap-2 rounded-2xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold shadow-lg sm:flex">
        <span className="grid size-7 place-items-center rounded-full bg-brand-50 text-brand-700">
          <Icon name="qr_code_2" className="text-base" />
        </span>
        PIX recebido · R$ 46,62
      </div>
      <div className="absolute -right-5 -bottom-5 hidden items-center gap-2 rounded-2xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold shadow-lg sm:flex">
        <span className="grid size-7 place-items-center rounded-full bg-brand-50 text-brand-700">
          <Icon name="two_wheeler" className="text-base" />
        </span>
        Pedido #5102 saiu para entrega
      </div>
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
        {/* Ferramentas que o sistema substitui (riscadas) → "Um só sistema" */}
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold text-stone-500">Substitui:</span>
          {TOOLS.map((t) => (
            <span key={t} className="rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-sm text-stone-500 line-through decoration-stone-300">
              {t}
            </span>
          ))}
          <Icon name="arrow_forward" className="text-xl text-stone-400" />
          <span className="rounded-full bg-ink px-3.5 py-1.5 text-sm font-semibold text-white">Um só sistema</span>
        </div>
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
