/** ABA "VISÃO GERAL": números principais, gráfico de pedidos por canal e cidades. */
import { Fragment } from 'react';
import type { AdminState } from '../data';
import type { AdminActions } from '../store';
import { Kpi, Tag } from '../ui';

const CITIES: [string, number][] = [
  ['Balsas', 520],
  ['Riachão', 142],
  ['São Raimundo das Mangabeiras', 131],
  ['Tasso Fragoso', 96],
  ['Carolina', 88],
  ['Loreto', 61],
];

/** Pedidos por canal nos últimos 30 dias (série simulada, sempre igual). */
function ChannelChart() {
  const N = 30, W = 640, H = 220, max = 14000;
  const y = (v: number) => H - 20 - (v / max) * (H - 40);
  const series = (
    [
      [10960, 9000, 1800, '#f1f5f2'],
      [4860, 3100, 700, '#76BA1B'],
      [2600, 1500, 400, '#4C9A2A'],
    ] as const
  ).map(([end, base, amp, color], j) => {
    const pts: [number, number][] = [];
    for (let i = 0; i < N; i++) {
      const v =
        i === N - 1
          ? end
          : base + ((end - base) * i) / N + amp * Math.sin(i * 1.7 + j) + (i % 7 === 5 ? amp * 1.4 : 0) - (i % 7 === 6 ? amp * 1.1 : 0);
      pts.push([20 + (i * (W - 40)) / (N - 1), y(v)]);
    }
    return { pts, color };
  });

  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} className="achart" preserveAspectRatio="none">
        {[0, 4000, 8000, 12000].map((g) => (
          <Fragment key={g}>
            <line x1="20" x2={W - 20} y1={y(g)} y2={y(g)} stroke="#222b25" />
            <text x="22" y={H - 24 - (g / max) * (H - 40)} fontSize="9" fill="#6f7b73">
              {g.toLocaleString('pt-BR')}
            </text>
          </Fragment>
        ))}
        {series.map((s) => {
          const last = s.pts[s.pts.length - 1];
          return (
            <Fragment key={s.color}>
              <polyline
                points={s.pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')}
                fill="none"
                stroke={s.color}
                strokeWidth="2"
              />
              <circle cx={last[0]} cy={last[1]} r="4" fill={s.color} />
            </Fragment>
          );
        })}
      </svg>
      <div className="row sm mu" style={{ justifyContent: 'space-between', padding: '0 8px' }}>
        <span>11/nov</span>
        <span>18/nov</span>
        <span>25/nov</span>
        <span>2/dez</span>
        <span>hoje</span>
      </div>
    </>
  );
}

export function Overview({ s, act }: { s: AdminState; act: AdminActions }) {
  const openPrivacy = s.privacy.filter((x) => x.status !== 'enviado' && x.status !== 'concluído').length;
  const waitingCouriers = s.couriers.filter((e) => e.status === 'aguardando').length;
  const needs: [AdminState['tab'], string, string, string][] = [
    ['loja', 'Lojas', `${s.stores.length} cadastros aguardando aprovação`, 'x-bl'],
    ['den', 'Denúncia', s.resolved['D-219'] ? 'nenhuma grave aberta' : '1 grave: produto vencido à venda', 'x-rd'],
    ['sup', 'Suporte', '2 chamados perto do prazo', 'x-yl'],
    ['aud', 'LGPD', `${openPrivacy} pedido(s) de titulares`, 'x-pu'],
    ['ent', 'Entregadores', `${waitingCouriers} aguardando aprovação`, 'x-gr'],
  ];

  return (
    <>
      <div className="kpis six">
        <Kpi dark label="Pedidos hoje" value="18.420" note="↑ 14% vs. quinta passada" />
        <Kpi label="Lojas ativas" value={(1284 + s.approved).toLocaleString('pt-BR')} note="+86 em dezembro" />
        <Kpi label="Vendido nas lojas · dez" value="R$ 6,12 mi" note="até hoje" />
        <Kpi label="Receita Tá No Jeito · dez" value="R$ 218 mil" valueClass="g2c" note="comissões, planos, anúncios" />
        <Kpi label="Clientes ativos" value="143.200" note="últimos 30 dias" />
        <Kpi label="Entregadores online" value="462" note="de 1.310 cadastrados" />
      </div>
      <div className="g2" style={{ gridTemplateColumns: 'minmax(0,1.6fr) minmax(0,1fr)' }}>
        <div className="cardw">
          <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
            <b>Pedidos por canal · últimos 30 dias</b>
            <span className="lg" style={{ marginLeft: 'auto' }}>
              <i style={{ background: '#f1f5f2' }} />
              Balcão
              <i style={{ background: 'var(--ac,#76BA1B)' }} />
              App
              <i style={{ background: '#4C9A2A' }} />
              WhatsApp
            </span>
          </div>
          <ChannelChart />
          <div className="row sm" style={{ marginTop: 8, flexWrap: 'wrap', gap: 14 }}>
            <span>
              Hoje: <b>10.960</b> balcão
            </span>
            <span className="g2c">
              <b>4.860</b> app
            </span>
            <span style={{ color: '#76BA1B' }}>
              <b>2.600</b> WhatsApp
            </span>
            <span className="mu" style={{ marginLeft: 'auto' }}>
              canais digitais: <b style={{ color: 'var(--pink,#fff)' }}>40%</b> dos pedidos
            </span>
          </div>
        </div>
        <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
          <div className="cardw">
            <b>Lojas por cidade</b>
            {CITIES.map(([city, n]) => (
              <Fragment key={city}>
                <div className="row sm" style={{ marginTop: 9 }}>
                  <span>{city}</span>
                  <b style={{ marginLeft: 'auto' }}>{n}</b>
                </div>
                <div className="bar2 dk" style={{ margin: '5px 0 0' }}>
                  <i style={{ width: `${n / 5.2}%` }} />
                </div>
              </Fragment>
            ))}
          </div>
          <div className="cardw">
            <b>Precisa de você</b>
            {needs.map(([tab, label, text, tone]) => (
              <button key={tab} className="need" onClick={() => act.setTab(tab)}>
                <Tag tone={tone}>{label}</Tag>
                <span>{text}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
