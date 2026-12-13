/**
 * TELA DE PERFIL (compartilhada entre os painéis)
 *
 * Mostra os dados da pessoa (nome, cargo, estatísticas, contato) e as opções de
 * aparência do painel: modo claro/escuro e cor de destaque (ver shared/theme.ts).
 */
import type { CSSProperties } from 'react';
import { bridge, type LegacyApi, type RoleKey } from '../bridge';
import { createStore, useStore } from '../lib/store';
import { ACCENTS, swatchBackground, type Theme, type ThemeMode } from './theme';

export interface ProfileData {
  name: string;
  initials: string;
  title: string;
  since: string;
  stats: [label: string, value: string][];
  phone: string;
  email: string;
  /** [id, rótulo] das notificações */
  notifications: [id: string, label: string][];
}

/** Interruptores do perfil, por papel. Sobrevivem à troca de papel. */
const prefs = createStore<{
  notif: Partial<Record<RoleKey, Record<string, boolean>>>;
  twoFactor: Partial<Record<RoleKey, boolean>>;
}>({ notif: {}, twoFactor: {} });

/** Troca o tema do papel (o estado fica no legado, que também desenha a abertura). */
function setTheme(api: LegacyApi, role: RoleKey, change: Partial<Theme>) {
  const t = api.S.thr[role];
  Object.assign(t, change);
  try {
    localStorage.setItem('tnj_tema_' + role, JSON.stringify(t));
  } catch {
    /* sem armazenamento: o tema só vale nesta visita */
  }
  bridge.notify();
  api.toast(
    change.mode ? (t.mode === 'escuro' ? 'Modo escuro ativado' : 'Modo claro ativado') : 'Cor de destaque: ' + ACCENTS[t.ac][0],
  );
}

function Toggle({ on, label, onClick, style }: { on: boolean; label: string; onClick: () => void; style?: CSSProperties }) {
  return (
    <button className={on ? 'tg on' : 'tg'} style={style} aria-label={label} onClick={onClick}>
      <i />
    </button>
  );
}

/** Cartão "Aparência" dos painéis: modo claro/escuro e cor de destaque. */
export function ThemePanel({ api, role }: { api: LegacyApi; role: RoleKey }) {
  const t = api.S.thr[role];
  const modes: [ThemeMode, string, string][] = [
    ['escuro', 'Escuro', '☾'],
    ['claro', 'Claro', '☀'],
  ];
  return (
    <div className="pfc">
      <div className="row">
        <b>Aparência</b>
        <span className="mu sm" style={{ marginLeft: 'auto' }}>
          só neste aparelho
        </span>
      </div>
      <div className="pthm">
        {modes.map(([m, label, icon]) => (
          <button key={m} className={t.mode === m ? 'on' : undefined} onClick={() => setTheme(api, role, { mode: m })}>
            <span>{icon}</span>
            {label}
          </button>
        ))}
      </div>
      <p className="mu sm" style={{ margin: '12px 0 8px' }}>
        Cor de destaque · <b>{ACCENTS[t.ac][0]}</b>
      </p>
      <div className="thsw">
        {Object.entries(ACCENTS).map(([k, a]) => (
          <button
            key={k}
            className={t.ac === k ? 'on' : undefined}
            aria-label={a[0]}
            title={a[0]}
            style={{ background: swatchBackground(k) }}
            onClick={() => setTheme(api, role, { ac: k })}
          />
        ))}
      </div>
    </div>
  );
}

/** Tela "Meu perfil" dos painéis (dados, notificações, segurança e aparência). */
export function ProfileView({ api, role, data: P }: { api: LegacyApi; role: RoleKey; data: ProfileData }) {
  const p = useStore(prefs);
  const notif = p.notif[role] ?? {};
  const twoFactor = !!p.twoFactor[role];

  function toggleNotif(id: string) {
    const on = notif[id] === false; // começa ligada; o clique inverte
    prefs.update((d) => {
      (d.notif[role] ??= {})[id] = on;
    });
    api.toast(on ? 'Notificação ligada' : 'Notificação desligada');
  }
  function toggleTwoFactor() {
    prefs.update((d) => {
      d.twoFactor[role] = !twoFactor;
    });
    api.toast(!twoFactor ? 'Verificação em duas etapas ativada' : 'Verificação em duas etapas desativada');
  }

  return (
    <div className={role === 'ent' ? 'pfw pfn' : 'pfw'}>
      <div className="pfc pfh">
        <span className="pfav">{P.initials}</span>
        <div style={{ minWidth: 0 }}>
          <b className="pfnm">{P.name}</b>
          <div className="mu sm">{P.title}</div>
          <div className="mu sm">{P.since}</div>
        </div>
      </div>
      <div className="pfst">
        {P.stats.map(([label, value]) => (
          <div key={label}>
            <small>{label}</small>
            <b>{value}</b>
          </div>
        ))}
      </div>
      <div className="pfg">
        <div className="pfc">
          <b>Dados pessoais</b>
          {[
            ['Nome', P.name],
            ['Telefone', P.phone],
            ['E-mail', P.email],
          ].map(([k, v]) => (
            <div className="pfr" key={k}>
              <span className="mu sm">{k}</span>
              <span className="pfv">{v}</span>
            </div>
          ))}
          <button className="pfb" onClick={() => api.toast('Na versão real você edita e confirma por SMS')}>
            Editar dados
          </button>
        </div>
        <div className="pfc">
          <b>Notificações</b>
          {P.notifications.map(([id, label]) => (
            <div className="pfr" key={id}>
              <span>{label}</span>
              <Toggle on={notif[id] !== false} label={label} style={{ marginLeft: 'auto' }} onClick={() => toggleNotif(id)} />
            </div>
          ))}
        </div>
        <div className="pfc">
          <b>Segurança</b>
          <div className="pfr">
            <span>Verificação em duas etapas</span>
            <Toggle on={twoFactor} label="Verificação em duas etapas" style={{ marginLeft: 'auto' }} onClick={toggleTwoFactor} />
          </div>
          <div className="pfr">
            <span>Último acesso</span>
            <span className="mu sm" style={{ marginLeft: 'auto' }}>
              hoje, 07:58 · este aparelho
            </span>
          </div>
          <div className="row" style={{ gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
            <button className="pfb" onClick={() => api.toast('Enviamos um link para trocar a senha (simulação)')}>
              Trocar senha
            </button>
            <button className="pfb out" onClick={() => api.toast('Saída simulada: no sistema real volta para o login')}>
              Sair da conta
            </button>
          </div>
        </div>
        <ThemePanel api={api} role={role} />
      </div>
    </div>
  );
}
