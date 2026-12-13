/**
 * ROTAS (navegação entre páginas)
 *
 * O site não tem várias páginas HTML: ele usa o trecho depois do "#" na URL
 * para saber o que mostrar. Este arquivo lê e monta esses endereços.
 */
import { useEffect, useState } from 'react';
import type { RoleKey } from '../bridge';

/**
 * Rotas pelo hash, para o botão Voltar do navegador funcionar e cada
 * demonstração ter um link próprio:
 *   #/            apresentação
 *   #/demo        escolha da demonstração
 *   #/demo/dono   uma demonstração
 */
export type Route = { name: 'home' } | { name: 'demos' } | { name: 'demo'; role: RoleKey };

/** Tradução do código interno do papel para o nome que aparece na URL. */
export const SLUGS: Record<RoleKey, string> = {
  dn: 'dono',
  cx: 'caixa',
  sep: 'separador',
  ent: 'entregador',
  cli: 'cliente',
  ad: 'plataforma',
};

/** O caminho inverso: do nome na URL ("caixa") para o código interno ("cx"). */
const BY_SLUG = Object.fromEntries(Object.entries(SLUGS).map(([k, v]) => [v, k as RoleKey]));

/** Transforma o texto do hash (ex.: "#/demo/caixa") em um objeto de rota. */
export function parse(hash: string): Route {
  // Tira o "#/" do começo e separa pelas barras: "#/demo/caixa" → ["demo", "caixa"]
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  // Qualquer coisa que não comece com "demo" volta para a página inicial.
  if (parts[0] !== 'demo') return { name: 'home' };
  const role = parts[1] ? BY_SLUG[parts[1]] : undefined;
  // Com papel válido → abre a demonstração; sem papel → lista de demonstrações.
  return role ? { name: 'demo', role } : { name: 'demos' };
}

/** Links prontos para usar nos <a href>, assim ninguém precisa escrever o "#" na mão. */
export const href = {
  home: '#/',
  demos: '#/demo',
  demo: (k: RoleKey) => `#/demo/${SLUGS[k]}`,
};

/** Hook do React que devolve a rota atual e se atualiza sozinho quando a URL muda. */
export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(location.hash));
  useEffect(() => {
    // Sempre que o # da URL mudar: atualiza a rota e volta a página para o topo.
    const on = () => {
      setRoute(parse(location.hash));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', on);
    // Ao desmontar, para de escutar (evita vazamento de memória).
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
