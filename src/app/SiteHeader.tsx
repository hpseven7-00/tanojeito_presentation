/**
 * CABEÇALHO DO SITE
 *
 * Barra fixa no topo da apresentação e da página de escolha, com a marca
 * e os links de navegação.
 */
import { Icon } from './Icon';
import { href } from './route';

/** Caminho da imagem do logo (funciona mesmo se o site não estiver na raiz do domínio). */
export const LOGO = `${import.meta.env.BASE_URL}favicon.png`;

/** Rola a página suavemente até o elemento com esse id. */
export function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** Logo + nome "Tá No Jeito" (com um subtítulo opcional); clicar volta ao início. */
export function Brand({ sub }: { sub?: string }) {
  return (
    <a href={href.home} className="flex items-center gap-3 no-underline text-ink">
      <img src={LOGO} alt="" className="size-9 rounded-xl" />
      <span className="leading-tight">
        <b className="block text-[15px] font-extrabold tracking-tight">Tá No Jeito</b>
        {sub && <span className="block text-xs text-stone-500">{sub}</span>}
      </span>
    </a>
  );
}

/** Barra do topo da apresentação e da escolha de demonstração. */
export function SiteHeader({ page }: { page: 'home' | 'demos' }) {
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5">
        <Brand sub={page === 'demos' ? 'Demonstração' : undefined} />
        {/* Na página inicial: links que rolam até as seções. Na escolha: botão de voltar. */}
        {page === 'home' ? (
          <nav className="ml-auto hidden items-center gap-7 text-sm font-medium text-stone-600 md:flex">
            <button type="button" className="cursor-pointer hover:text-ink" onClick={() => scrollToId('como-funciona')}>
              Como funciona
            </button>
            <button type="button" className="cursor-pointer hover:text-ink" onClick={() => scrollToId('beneficios')}>
              Benefícios
            </button>
            <button type="button" className="cursor-pointer hover:text-ink" onClick={() => scrollToId('antes-e-depois')}>
              Antes e depois
            </button>
          </nav>
        ) : (
          <a
            href={href.home}
            className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 no-underline hover:text-ink"
          >
            <Icon name="arrow_back" className="text-lg" />
            <span className="hidden sm:inline">Voltar à apresentação</span>
            <span className="sm:hidden">Início</span>
          </a>
        )}
        {/* Botão principal "Fazer demonstração" (só na página inicial) */}
        {page === 'home' && (
          <a
            href={href.demos}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white no-underline shadow-sm transition hover:bg-brand-900 max-md:ml-auto"
          >
            <Icon name="play_arrow" fill className="text-lg" />
            <span className="max-sm:hidden">Fazer demonstração</span>
            <span className="sm:hidden">Demonstração</span>
          </a>
        )}
      </div>
    </header>
  );
}
