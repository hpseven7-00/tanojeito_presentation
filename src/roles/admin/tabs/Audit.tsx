/** ABA "AUDITORIA": disponibilidade dos serviços, segurança, registro de ações e pedidos da LGPD. */
import type { AdminState } from '../data';
import type { AdminActions } from '../store';
import { Chip, Tag } from '../ui';

/** [serviço, disponibilidade, sem incidentes] */
const UPTIME: [string, string, boolean][] = [
  ['API e app', '99,98%', true],
  ['WhatsApp', '99,9%', true],
  ['Pagamentos PIX', '100%', true],
  ['Emissão NFC-e', '99,7%', true],
  ['Mapas e rotas', '98,9%', false],
];

/** Quantas linhas o registro de auditoria tem no começo (as novas ganham destaque). */
const INITIAL_LOG_SIZE = 6;

/** Auditoria, segurança e pedidos de titulares (LGPD). */
export function Audit({ s, act }: { s: AdminState; act: AdminActions }) {
  const security: [string, string, boolean][] = [
    ['Admins com verificação em 2 etapas', '6 de 6', true],
    ['Lojistas com 2 etapas', s.settings.mfa ? '100% (obrigatório)' : '71%', !!s.settings.mfa],
    ['Último backup', 'hoje, 04:00', false],
    ['Senhas guardadas com criptografia', 'sim', true],
  ];

  return (
    <>
      <div className="kpis five">
        {UPTIME.map(([name, value, ok]) => (
          <div key={name} className="kpi">
            <small>
              <i className={ok ? 'dot2' : 'dot2 y'} />
              {name}
            </small>
            <b>{value}</b>
            <span>no ar · últimos 30 dias</span>
          </div>
        ))}
      </div>
      <div className="g2" style={{ gridTemplateColumns: 'minmax(0,1.5fr) minmax(0,1fr)' }}>
        <div className="cardw">
          <div className="row">
            <b>Registro de ações sensíveis</b>
            <Tag style={{ marginLeft: 'auto' }}>não pode ser apagado</Tag>
          </div>
          <div className="tw">
            <table className="tbl">
              <tbody>
                <tr>
                  <th>Quando</th>
                  <th>Quem</th>
                  <th>Ação</th>
                  <th>Onde</th>
                </tr>
                {s.log.slice(0, 9).map((l, i) => (
                  <tr key={s.log.length - i} className={i === 0 && s.log.length > INITIAL_LOG_SIZE ? 'newr' : ''}>
                    <td>{l[0]}</td>
                    <td>{l[1]}</td>
                    <td>{l[2]}</td>
                    <td className="mu">{l[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
          <div className="cardw">
            <b>Pedidos de titulares (LGPD)</b>
            {s.privacy.map((x, i) => (
              <div key={x.who} className="row sm" style={{ marginTop: 10, gap: 8 }}>
                <Tag tone={x.type === 'Excluir' ? 'x-pu' : 'x-bl'}>{x.type}</Tag>
                <span>{x.who}</span>
                {/vence/.test(x.status) ? (
                  <Chip style={{ marginLeft: 'auto' }} onClick={() => act.completePrivacy(i)}>
                    Concluir
                  </Chip>
                ) : (
                  <Tag tone="x-gr" style={{ marginLeft: 'auto' }}>
                    {x.status}
                  </Tag>
                )}
              </div>
            ))}
            <p className="mu sm" style={{ marginTop: 10 }}>
              Na exclusão, os dados pessoais são apagados e as notas fiscais ficam guardadas pelo prazo legal, sem identificar
              a pessoa.
            </p>
          </div>
          <div className="cardw">
            <b>Segurança</b>
            {security.map(([label, value, good]) => (
              <div key={label} className="row sm" style={{ marginTop: 10 }}>
                <span>{label}</span>
                <b style={{ marginLeft: 'auto' }} className={good ? 'g2c' : ''}>
                  {value}
                </b>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
