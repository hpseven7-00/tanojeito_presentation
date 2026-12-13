/** ABA "FINANCEIRO": receita por origem, planos, inadimplência e troca de período. */
import { Fragment } from 'react';
import { PERIODS, type AdminState, type Period } from '../data';
import type { AdminActions } from '../store';
import { Chip, Kpi, money, Tag } from '../ui';

/** [origem, valor no mês, % da receita, cor da barra] */
const SOURCES: [string, number, number, string][] = [
  ['Comissão sobre pedidos do app e WhatsApp', 278e3, 45, '#76BA1B'],
  ['Mensalidades dos planos', 251e3, 40, '#76BA1B'],
  ['Impulsionamento e anúncios', 63e3, 10, '#8fb4ff'],
  ['Parte do frete', 32e3, 5, '#c3a6ff'],
];

const PLANS: [string, string][] = [
  ['Essencial', '712'],
  ['Premium', '482'],
  ['Em teste', '90'],
];

const LATE: [string, string][] = [
  ['12 dias', 'Mercearia Santa Luzia'],
  ['8 dias', 'Distribuidora Rio Balsas'],
  ['3 dias', '+ 14 lojas'],
];

/** Financeiro da plataforma, por período. */
export function Finance({ s, act }: { s: AdminState; act: AdminActions }) {
  const k = PERIODS[s.period][0];

  return (
    <>
      <div className="row" style={{ gap: 6 }}>
        {(Object.keys(PERIODS) as Period[]).map((p) => (
          <Chip key={p} on={s.period === p} onClick={() => act.setPeriod(p)}>
            {PERIODS[p][1]}
          </Chip>
        ))}
        {/* data-ad="exp": o CSS usa este atributo para o tamanho do botão */}
        <button className="b1" style={{ marginLeft: 'auto' }} data-ad="exp" onClick={act.exportReport}>
          Exportar
        </button>
      </div>
      <div className="kpis">
        <Kpi dark label="Receita Tá No Jeito" value={money(624e3 * k)} note="↑ 18% vs. período anterior" />
        <Kpi label="Vendido pelas lojas (GMV)" value={money(17.1e6 * k)} note="balcão + app + WhatsApp" />
        <Kpi label="Repassado às lojas" value={money(6.53e6 * k)} note={`de ${money(6.84e6 * k)} vendidos online`} />
        <Kpi label="Repassado a entregadores" value={money(843e3 * k)} note="1.310 entregadores" />
      </div>
      <div className="g2" style={{ gridTemplateColumns: 'minmax(0,1.3fr) minmax(0,1fr)' }}>
        <div className="cardw">
          <b>De onde vem a receita</b>
          {SOURCES.map(([label, value, pct, color]) => (
            <Fragment key={label}>
              <div className="row sm" style={{ marginTop: 14 }}>
                <span>{label}</span>
                <b style={{ marginLeft: 'auto' }}>{money(value * k)}</b>
                <span className="mu" style={{ width: 42, textAlign: 'right' }}>
                  {pct}%
                </span>
              </div>
              <div className="bar2 dk" style={{ height: 10, margin: '6px 0 0' }}>
                <i style={{ width: `${(pct / 45) * 100}%`, background: color }} />
              </div>
            </Fragment>
          ))}
          <p className="mu sm" style={{ marginTop: 16 }}>
            Vendas no balcão não pagam comissão: a loja paga só a mensalidade do plano.
          </p>
        </div>
        <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
          <div className="cardw">
            <b>Planos das lojas</b>
            <div className="row" style={{ gap: 8, marginTop: 10 }}>
              {PLANS.map(([name, n], i) => (
                <div key={name} className="cardw" style={{ flex: 1, background: 'var(--pin0,#0f1411)' }}>
                  <small className="mu">{name}</small>
                  <b className={i === 1 ? 'bign g2c' : 'bign'} style={{ fontSize: 28 }}>
                    {n}
                  </b>
                </div>
              ))}
            </div>
          </div>
          <div className="cardw">
            <b>Mensalidades em atraso</b>
            {LATE.map(([days, who], i) => (
              <div key={who} className="row sm" style={{ marginTop: 10, gap: 10 }}>
                <Tag tone={i < 2 ? 'x-yl' : ''}>{days}</Tag>
                <span>{who}</span>
                {i < 2 ? (
                  <Chip on={!!s.reminders[i]} style={{ marginLeft: 'auto' }} onClick={() => act.sendReminder(i)}>
                    {s.reminders[i] ? 'lembrete enviado' : 'Enviar lembrete'}
                  </Chip>
                ) : (
                  <span className="mu" style={{ marginLeft: 'auto' }}>
                    no prazo de tolerância
                  </span>
                )}
              </div>
            ))}
            <p className="mu sm" style={{ marginTop: 12 }}>
              Depois de {s.settings.tol} dias, recursos extras ficam bloqueados até o pagamento.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
