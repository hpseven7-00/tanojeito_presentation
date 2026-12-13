/**
 * PÁGINA "ESCOLHA UMA DEMONSTRAÇÃO" (#/demo)
 *
 * Mostra um cartão para cada papel (dono, caixa, separador, entregador, cliente).
 * O primeiro (dono) aparece em destaque. Embaixo há um link para a Plataforma.
 */
import type { LegacyApi } from '../bridge';
import { DEMOS, PLATFORM, type Demo } from './demos';
import { Icon } from './Icon';
import { SiteFooter } from './Landing';
import { href } from './route';
import { SiteHeader } from './SiteHeader';

/** Selo de progresso no cartão ("2 de 4" ou "Concluída"). Some se nenhuma tarefa foi feita. */
function Progress({ api, demo }: { api: LegacyApi | undefined; demo: Demo }) {
  if (!api) return null;
  const list = api.MS[demo.key];
  const n = list.filter((m) => api.S.done.has(m[0])).length;
  if (!n) return null;
  const done = n === list.length;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
        done ? 'bg-brand-500 text-ink' : 'bg-brand-50 text-brand-900'
      }`}
    >
      <Icon name={done ? 'check_circle' : 'timelapse'} fill={done} className="text-sm" />
      {done ? 'Concluída' : `${n} de ${list.length}`}
    </span>
  );
}

/**
 * Cartão clicável de uma demonstração.
 * `featured` = cartão em destaque (maior, com a lista de tarefas e o selo "Comece por aqui").
 */
function Card({ demo, api, featured }: { demo: Demo; api?: LegacyApi; featured?: boolean }) {
  const tasks = api?.MS[demo.key] ?? [];
  return (
    <a
      href={href.demo(demo.key)}
      className={`group relative flex flex-col rounded-3xl border bg-white p-6 text-ink no-underline transition hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgba(14,20,17,.3)] ${
        featured ? 'border-brand-200 ring-4 ring-brand-50 md:col-span-2 lg:col-span-1 lg:row-span-2' : 'border-stone-200 hover:border-stone-300'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={`grid size-12 place-items-center rounded-2xl ${featured ? 'bg-brand-500 text-ink' : 'bg-ink text-brand-400'}`}
        >
          <Icon name={demo.icon} className="text-[26px]" />
        </span>
        <div className="flex flex-wrap justify-end gap-1.5">
          {featured && (
            <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-white">Comece por aqui</span>
          )}
          <Progress api={api} demo={demo} />
        </div>
      </div>
      <h2 className="mt-5 mb-0 text-2xl font-extrabold tracking-tight">{demo.name}</h2>
      <p className="mt-2 mb-0 text-[15px] leading-relaxed text-stone-600">{demo.summary}</p>

      {featured && tasks.length > 0 && (
        <ol className="mt-6 list-none space-y-2.5 p-0">
          {tasks.map((m, i) => (
            <li key={m[0]} className="flex items-center gap-3 text-sm">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-900">
                {i + 1}
              </span>
              {m[1]}
            </li>
          ))}
        </ol>
      )}

      {/* Rodapé do cartão: aparelho simulado, tempo estimado e seta */}
      <div className="mt-auto flex items-center gap-4 pt-6 text-xs font-medium text-stone-500">
        <span className="inline-flex items-center gap-1">
          <Icon name={demo.wide ? 'desktop_windows' : 'smartphone'} className="text-base" />
          {demo.device}
        </span>
        <span className="inline-flex items-center gap-1">
          <Icon name="schedule" className="text-base" />
          {demo.time}
        </span>
        <span className="ml-auto grid size-9 place-items-center rounded-full bg-stone-100 text-ink transition group-hover:bg-brand-500">
          <Icon name="arrow_forward" className="text-lg" />
        </span>
      </div>
    </a>
  );
}

export function DemoPicker({ api }: { api?: LegacyApi }) {
  return (
    <div className="min-h-screen bg-stone-50 text-ink">
      <SiteHeader page="demos" />
      <main className="mx-auto max-w-6xl px-5 py-14 sm:py-16">
        <div className="max-w-2xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[.14em] text-brand-700">Demonstração interativa</p>
          <h1 className="m-0 text-[clamp(34px,5vw,48px)] leading-tight font-extrabold tracking-[-0.03em] text-balance">
            Qual parte do sistema você quer ver?
          </h1>
          <p className="mt-4 text-lg text-stone-600">
            Cada demonstração tem 4 tarefas curtas. Você usa a tela como se fosse de verdade, e nada é cobrado.
          </p>
        </div>

        {/* Grade de cartões; o primeiro da lista (dono) é o destaque */}
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {DEMOS.map((d, i) => (
            <Card key={d.key} demo={d} api={api} featured={i === 0} />
          ))}
        </div>

        {/* Link discreto para a demonstração interna (Plataforma) */}
        <p className="mt-10 text-center text-sm text-stone-500">
          Você é da equipe Tá No Jeito?{' '}
          <a href={href.demo(PLATFORM.key)} className="font-semibold text-brand-700 hover:underline">
            Ver o painel da plataforma
          </a>
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
