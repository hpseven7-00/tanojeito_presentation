/**
 * PAINEL DA PLATAFORMA (Super Admin) — papel "ad"
 *
 * Moldura do painel: menu lateral, título e a aba aberta. Cada aba é um
 * componente em ./tabs. Os dados ficam em data.ts e as ações (aprovar loja,
 * responder chamado...) em store.ts.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, type ComponentType } from 'react';
import type { LegacyApi } from '../../bridge';
import { ProfileView } from '../../shared/Profile';
import { panelThemeClass, panelThemeVars } from '../../shared/theme';
import { ADMIN_PROFILE, TAB_TITLES, type AdminState, type AdminTab } from './data';
import { adminActions, useAdmin, type AdminActions } from './store';
import { Audit } from './tabs/Audit';
import { Finance } from './tabs/Finance';
import { Overview } from './tabs/Overview';
import { Couriers, Users } from './tabs/People';
import { Reports } from './tabs/Reports';
import { Settings } from './tabs/Settings';
import { Stores } from './tabs/Stores';
import { Support } from './tabs/Support';
import { AdminIcon } from './ui';

/** Itens do menu: [aba, rótulo, contador opcional]. */
function menu(s: AdminState): [AdminTab, string, number?][] {
  return [
    ['ver', 'Visão geral'],
    ['loja', 'Lojas', s.stores.length],
    ['den', 'Denúncias', s.reports.filter((d) => !s.resolved[d.id]).length],
    ['sup', 'Suporte', 7 - Object.keys(s.ticketDone).length],
    ['fin', 'Financeiro'],
    ['usr', 'Usuários'],
    ['ent', 'Entregadores'],
    ['aud', 'Auditoria e LGPD'],
    ['cfg', 'Configurações'],
    ['perfil', 'Meu perfil'],
  ];
}

const TABS: Record<Exclude<AdminTab, 'perfil'>, ComponentType<{ s: AdminState; act: AdminActions }>> = {
  ver: Overview,
  loja: Stores,
  den: Reports,
  sup: Support,
  fin: Finance,
  usr: Users,
  ent: Couriers,
  aud: Audit,
  cfg: Settings,
};

/** Central da plataforma (Super Admin), no monitor. */
export function AdminPanel({ api }: { api: LegacyApi }) {
  const s = useAdmin();
  const act = useMemo(() => adminActions(api), [api]);
  const mainRef = useRef<HTMLDivElement>(null);
  const shownTab = useRef<AdminTab | null>(null);
  const theme = api.S.thr.ad;

  // abrir a visão geral conclui a missão "Veja a visão geral"
  useEffect(() => {
    if (s.tab === 'ver') api.mark('ad_ver');
  }, [s.tab, api]);

  // Ao trocar de aba: volta ao topo e anima a entrada do conteúdo (classe swp2).
  // Nos outros renders a classe sai, para elementos novos da mesma aba não animarem.
  useLayoutEffect(() => {
    const m = mainRef.current;
    if (!m) return;
    const prev = shownTab.current;
    shownTab.current = s.tab;
    m.classList.remove('swp2');
    if (prev === null || prev === s.tab) return;
    m.scrollTo({ top: 0 });
    void m.offsetWidth;
    m.classList.add('swp2');
    // a animação mais longa (0,42 s + 0,16 s de atraso) já terminou
    const t = setTimeout(() => m.classList.remove('swp2'), 700);
    return () => clearTimeout(t);
  });

  const Body = s.tab === 'perfil' ? null : TABS[s.tab];

  return (
    <>
      <div className={`mon ${panelThemeClass(theme)}`} style={panelThemeVars(theme)}>
        <div className="pdv dkp">
          <div className="dnw">
            <nav className="dside wide2">
              <div className="row" style={{ gap: 10, padding: '4px 6px 14px' }}>
                <img src={api.LOGO} alt="" style={{ width: 38, height: 38, borderRadius: 11 }} />
                <div>
                  <b style={{ fontSize: 14 }}>Tá No Jeito</b>
                  <div className="mu sm">Central da plataforma</div>
                </div>
              </div>
              {menu(s).map(([tab, label, count]) => (
                <button key={tab} className={s.tab === tab ? 'on' : ''} onClick={() => act.setTab(tab)}>
                  <AdminIcon name={tab} />
                  <span>{label}</span>
                  {!!count && <em>{count}</em>}
                </button>
              ))}
              <div className="me2">
                <div className="avt" style={{ background: '#c3a6ff', width: 38, height: 38, fontSize: 13 }}>
                  PH
                </div>
                <div>
                  <b style={{ fontSize: 13 }}>Paulo Henrique</b>
                  <div className="mu sm">Super Administrador</div>
                </div>
              </div>
            </nav>
            <div className="dmain" ref={mainRef}>
              <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
                <b className="bign" style={{ fontSize: 26 }}>
                  {TAB_TITLES[s.tab]}
                </b>
                {s.tab === 'ver' && (
                  <>
                    <span className="tg2">qui, 10 dez · 16:40</span>
                    <span className="tg2 x-gr">
                      <i className="dot2" />
                      Todos os sistemas ok
                    </span>
                  </>
                )}
                <span className="mu sm" style={{ marginLeft: 'auto' }}>
                  Simulação · Central Tá No Jeito
                </span>
              </div>
              {Body ? <Body s={s} act={act} /> : <ProfileView api={api} role="ad" data={ADMIN_PROFILE} />}
            </div>
          </div>
          {/* #toast: o legado e api.toast escrevem aqui */}
          <div className="toast" id="toast" />
        </div>
      </div>
      <p className="note" style={{ textAlign: 'center' }}>
        Painel da plataforma (Super Admin) · números fictícios
      </p>
    </>
  );
}
