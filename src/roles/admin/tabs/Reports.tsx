/** ABA "DENÚNCIAS": tabela de denúncias, detalhe do caso e ações de moderação. */
import type { AdminState } from '../data';
import type { AdminActions } from '../store';
import { severityTone, Tag } from '../ui';

const RULES: [string, string, string][] = [
  ['x-rd', 'Grave', 'resposta em até 2 h · produto sai do ar na hora'],
  ['x-yl', 'Média', 'a outra parte tem 24 h para se defender'],
  ['', 'Baixa', 'análise em até 3 dias'],
  ['x-pu', '3 strikes', '3 advertências em 90 dias suspendem a conta'],
];

/** Denúncias e moderação. */
export function Reports({ s, act }: { s: AdminState; act: AdminActions }) {
  const D = s.reports[s.reportSel];
  const done = s.reportActs[D.id] ?? {};
  const resolved = !!s.resolved[D.id];

  return (
    <>
      <div className="cardw" style={{ padding: '6px 8px' }}>
        <div className="tw">
          <table className="tbl dt">
            <tbody>
              <tr>
                <th>#</th>
                <th>Tipo</th>
                <th>Alvo</th>
                <th>Denunciado por</th>
                <th>Gravidade</th>
                <th>Aberta há</th>
                <th>Situação</th>
              </tr>
              {s.reports.map((d, i) => {
                const ok = !!s.resolved[d.id];
                return (
                  // data-ad só dá o estilo de linha clicável (CSS .dt tr[data-ad])
                  <tr key={d.id} className={i === s.reportSel ? 'sel' : ''} data-ad="ds" onClick={() => act.selectReport(i)}>
                    <td>{d.id}</td>
                    <td>
                      <b>{d.title}</b>
                    </td>
                    <td>{d.target}</td>
                    <td className="mu">{d.by}</td>
                    <td>
                      <Tag tone={severityTone(d.severity)}>{d.severity}</Tag>
                    </td>
                    <td>{d.age}</td>
                    <td>
                      <Tag tone={ok || i === 0 ? 'x-gr' : ''}>{ok ? 'Resolvida' : d.status}</Tag>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="g2" style={{ gridTemplateColumns: 'minmax(0,1.3fr) minmax(0,1fr)' }}>
        <div className="cardw">
          <div className="row">
            <b className="bign" style={{ fontSize: 26 }}>
              {D.id} · {D.title.toLowerCase()}
            </b>
            <Tag tone={severityTone(D.severity)} style={{ marginLeft: 'auto' }}>
              {D.severity}
            </Tag>
          </div>
          <p style={{ margin: '8px 0 12px' }}>{D.text}</p>
          <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
            <div className="doc">foto enviada</div>
            <div className="cardw" style={{ flex: 1, minWidth: 200, background: 'var(--pin0,#0f1411)' }}>
              <b>O que o sistema já checou</b>
              <div className="mu sm" style={{ marginTop: 4 }}>
                {D.checked}
              </div>
            </div>
          </div>
          {resolved ? (
            <div className="troco dk" style={{ marginTop: 12 }}>
              Denúncia resolvida. As duas partes foram avisadas.
            </div>
          ) : (
            <div className="row" style={{ gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
              {D.actions.map(([id, label]) => (
                <button
                  key={id}
                  className={['b1', done[id] && 'done', id === 'adv' && 'warn'].filter(Boolean).join(' ')}
                  onClick={() => act.reportAction(id)}
                >
                  {done[id] ? '✓ ' : ''}
                  {label}
                </button>
              ))}
              <button className="b1 g" style={{ marginLeft: 'auto' }} onClick={act.resolveReport}>
                Resolver
              </button>
            </div>
          )}
        </div>
        <div className="cardw">
          <b>Regras de moderação</b>
          {RULES.map(([tone, label, text]) => (
            <div key={label} className="row sm" style={{ marginTop: 12, gap: 10 }}>
              <Tag tone={tone} style={{ flex: 'none' }}>
                {label}
              </Tag>
              <span>{text}</span>
            </div>
          ))}
          <p className="mu sm" style={{ marginTop: 14 }}>
            Mercado Avenida: {s.strike ? 2 : 1} de 3 advertências em 90 dias.
          </p>
        </div>
      </div>
    </>
  );
}
