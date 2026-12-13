/**
 * PÁGINA DE UMA DEMONSTRAÇÃO (#/demo/dono, #/demo/caixa...)
 *
 * Mostra o cabeçalho, a lista de 4 tarefas do papel escolhido (com progresso)
 * e, ao lado ou abaixo, a tela simulada (celular ou monitor) onde a pessoa interage.
 */
import { memo, type ReactNode } from 'react';
import type { LegacySnapshot, Mission } from '../bridge';
import { DEMOS, demoOf, type Demo } from './demos';
import { Icon } from './Icon';
import { href } from './route';
import { Brand } from './SiteHeader';

/**
 * Palco legado: o código antigo desenha nele via innerHTML, por isso o React
 * nunca mexe no conteúdo. Fica montado o tempo todo (os temporizadores do
 * legado continuam escrevendo nele), só escondido fora da demonstração.
 */
export const LegacyStage = memo(function LegacyStage({ hidden }: { hidden: boolean }) {
  return <section className="stage" id="stage" style={hidden ? { display: 'none' } : undefined} />;
});

/**
 * Um item da lista de tarefas.
 * Estados: 'done' (feita, verde com ✓), 'now' (a próxima, destacada) e 'todo' (ainda não).
 */
function TaskItem({ m, i, state, wide }: { m: Mission; i: number; state: 'done' | 'now' | 'todo'; wide: boolean }) {
  const base = 'flex gap-3 rounded-2xl border p-4 transition';
  const tone =
    state === 'done'
      ? 'border-brand-200 bg-brand-50'
      : state === 'now'
        ? 'border-ink bg-white shadow-[0_12px_28px_-16px_rgba(14,20,17,.45)]'
        : 'border-stone-200 bg-white';
  return (
    <li className={`${base} ${tone} ${wide ? 'items-start' : 'items-center'}`}>
      <span
        className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${
          state === 'done' ? 'bg-brand-500 text-ink' : state === 'now' ? 'bg-ink text-white' : 'bg-stone-100 text-stone-500'
        }`}
      >
        {state === 'done' ? <Icon name="check" className="text-lg" /> : i + 1}
      </span>
      <span className="min-w-0">
        <b className={`block text-[15px] leading-snug ${state === 'done' ? 'text-brand-900' : 'text-ink'}`}>{m[1]}</b>
        {m[2] && state !== 'done' && <span className="mt-0.5 block text-[13px] text-stone-500">{m[2]}</span>}
        {state === 'now' && !wide && (
          <span className="mt-1.5 inline-block rounded-full bg-brand-500 px-2 py-0.5 text-[11px] font-bold text-ink">
            agora
          </span>
        )}
      </span>
    </li>
  );
}

/** Cartão de parabéns quando as 4 tarefas terminam, com link para a próxima demonstração. */
function Finished({ demo, wide }: { demo: Demo; wide: boolean }) {
  // Próxima demonstração da lista (depois da última, volta para a primeira).
  const i = DEMOS.findIndex((d) => d.key === demo.key);
  const next = DEMOS[(i + 1) % DEMOS.length];
  return (
    <div
      className={`flex gap-5 rounded-3xl bg-ink p-6 text-white ${wide ? 'flex-wrap items-center' : 'flex-col'}`}
      role="status"
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-500 text-ink">
        <Icon name="celebration" className="text-2xl" />
      </span>
      <div className="min-w-0 flex-1">
        <b className="block text-lg">Demonstração concluída!</b>
        <span className="text-sm text-white/70">Você fez as 4 tarefas de {demo.name.toLowerCase()}.</span>
      </div>
      <div className="flex flex-wrap gap-2">
        <a
          href={href.demo(next.key)}
          className="inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-4 py-2.5 text-sm font-bold text-ink no-underline hover:bg-brand-400"
        >
          Ver {next.name.toLowerCase()}
          <Icon name="arrow_forward" className="text-lg" />
        </a>
        <a
          href={href.demos}
          className="inline-flex items-center rounded-full border border-white/25 px-4 py-2.5 text-sm font-semibold text-white no-underline hover:bg-white/10"
        >
          Todas as demonstrações
        </a>
      </div>
    </div>
  );
}

interface DemoViewProps {
  snap: LegacySnapshot | null;
  hidden: boolean;
  /** palco React (papéis já migrados), desenhado no lugar do legado */
  reactStage: ReactNode;
}

export function DemoView({ snap, hidden, reactStage }: DemoViewProps) {
  const api = snap?.api;
  const role = api?.S.role ?? 'dn'; // papel atual (padrão: dono)
  const demo = demoOf(role); // textos e dados da demonstração desse papel
  const wide = demo.wide; // true = monitor (layout largo); false = celular
  const list = api?.MS[role] ?? []; // as 4 tarefas do papel
  const n = list.filter((m) => api!.S.done.has(m[0])).length; // quantas já foram feitas
  const next = list.find((m) => !api!.S.done.has(m[0])); // próxima tarefa a fazer
  const finished = list.length > 0 && n === list.length; // terminou tudo?

  return (
    <div className={`min-h-screen bg-stone-50 text-ink ${hidden ? 'hidden' : ''}`}>
      {/* Cabeçalho: voltar para a lista, nome do papel/aparelho e a marca */}
      <header className="sticky top-0 z-40 border-b border-stone-200/70 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-5">
          <a
            href={href.demos}
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 py-2 pr-4 pl-3 text-sm font-semibold text-ink no-underline transition hover:bg-stone-50"
          >
            <Icon name="arrow_back" className="text-lg" />
            <span className="max-sm:hidden">Demonstrações</span>
          </a>
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-ink text-brand-400">
              <Icon name={demo.icon} className="text-xl" />
            </span>
            <span className="min-w-0 leading-tight">
              <b className="block truncate">{demo.name}</b>
              <span className="block truncate text-xs text-stone-500">{demo.device}</span>
            </span>
          </div>
          <div className="ml-auto max-md:hidden">
            <Brand />
          </div>
        </div>
      </header>

      {/* Corpo: no monitor, tarefas em cima e tela embaixo; no celular, tarefas ao lado */}
      <div
        className={`demo-stage mx-auto grid gap-8 px-5 py-8 ${
          wide ? 'demo-wide max-w-7xl' : 'max-w-5xl items-start lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-14'
        }`}
      >
        <aside className={wide ? '' : 'lg:sticky lg:top-24'}>
          <div className={wide ? 'flex flex-wrap items-end justify-between gap-x-8 gap-y-2' : ''}>
            <div>
              <p className="m-0 text-sm text-stone-500">{demo.who}</p>
              <h1 className={`mt-1 mb-0 font-extrabold tracking-tight ${wide ? 'text-2xl' : 'text-3xl'}`}>
                {demo.headline}
              </h1>
            </div>
            <p className={`${wide ? 'm-0' : 'mt-2 mb-0'} text-sm font-semibold text-stone-500`}>
              {n} de {list.length} tarefas
            </p>
          </div>
          {!wide && <p className="mt-3 mb-0 text-[15px] text-stone-600">{demo.summary}</p>}

          {/* Lista das tarefas */}
          <ol className={`mt-5 list-none p-0 ${wide ? 'grid gap-3 sm:grid-cols-2 lg:grid-cols-4' : 'space-y-3'}`}>
            {list.map((m, i) => (
              <TaskItem
                key={m[0]}
                m={m}
                i={i}
                wide={wide}
                state={api!.S.done.has(m[0]) ? 'done' : next === m ? 'now' : 'todo'}
              />
            ))}
          </ol>

          {finished && (
            <div className="mt-5">
              <Finished demo={demo} wide={wide} />
            </div>
          )}

          {!wide && (
            <p className="mt-6 flex items-center gap-1.5 text-xs text-stone-500">
              <Icon name="lock" className="text-sm" /> Dados fictícios. Nenhum pagamento é feito.
            </p>
          )}
        </aside>

        {/* Tela simulada: o palco legado OU o palco React (nunca os dois visíveis) */}
        <div className="min-w-0">
          <LegacyStage hidden={!!reactStage} />
          {reactStage}
        </div>
      </div>
    </div>
  );
}
