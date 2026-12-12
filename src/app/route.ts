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

export const SLUGS: Record<RoleKey, string> = {
  dn: 'dono',
  cx: 'caixa',
  sep: 'separador',
  ent: 'entregador',
  cli: 'cliente',
  ad: 'plataforma',
};

const BY_SLUG = Object.fromEntries(Object.entries(SLUGS).map(([k, v]) => [v, k as RoleKey]));

export function parse(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] !== 'demo') return { name: 'home' };
  const role = parts[1] ? BY_SLUG[parts[1]] : undefined;
  return role ? { name: 'demo', role } : { name: 'demos' };
}

export const href = {
  home: '#/',
  demos: '#/demo',
  demo: (k: RoleKey) => `#/demo/${SLUGS[k]}`,
};

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(location.hash));
  useEffect(() => {
    const on = () => {
      setRoute(parse(location.hash));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
