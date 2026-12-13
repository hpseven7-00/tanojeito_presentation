/** ABA "LOJAS": lista de lojas pedindo cadastro, com documentos, risco e botões de aprovar/recusar. */
import type { AdminState } from '../data';
import type { AdminActions } from '../store';
import { Tag } from '../ui';

const statusTone = (st: string) => (st === 'faltam docs' ? 'x-yl' : st === 'analisando' ? 'x-gr' : '');

/** Aprovação de lojas novas. */
export function Stores({ s, act }: { s: AdminState; act: AdminActions }) {
  const L = s.stores[s.storeSel];
  if (!L) {
    return (
      <div className="cardw" style={{ textAlign: 'center', padding: 60 }}>
        <div className="big">✓</div>
        <b className="mt">Nenhuma loja aguardando</b>
        <p className="mu">Todas as lojas foram analisadas.</p>
      </div>
    );
  }

  return (
    <div className="g2" style={{ gridTemplateColumns: 'minmax(0,.8fr) minmax(0,1.4fr)' }}>
      <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
        {s.stores.map((l, i) => (
          <button key={l.name} className={i === s.storeSel ? 'cardw lc on' : 'cardw lc'} onClick={() => act.selectStore(i)}>
            <div className="row">
              <b>{l.name}</b>
              <Tag tone={statusTone(l.status)} style={{ marginLeft: 'auto' }}>
                {l.status}
              </Tag>
            </div>
            <div className="mu sm">
              {l.city} · {l.kind} · {l.since}
            </div>
          </button>
        ))}
        <div className="cardw">
          <small className="mu">Prazo de análise</small>
          <b className="bign">até 24 h</b>
          <div className="mu sm">média de dezembro: 6 h</div>
        </div>
      </div>

      <div className="cardw">
        <div className="row" style={{ gap: 14 }}>
          <div className="avt" style={{ background: L.color, width: 64, height: 64, fontSize: 20 }}>
            {L.initials}
          </div>
          <div>
            <b className="bign" style={{ fontSize: 28 }}>
              {L.name}
            </b>
            <div className="mu sm">
              Responsável: {L.owner} · plano escolhido: {L.plan} · {L.city}, MA
            </div>
          </div>
        </div>
        <div className="ckg">
          {L.checks.map(([item, detail, ok]) => (
            <div key={item} className={ok ? 'ck' : 'ck w'}>
              <span>{ok ? '✓' : '!'}</span>
              <div>
                <b>{item}</b>
                <div className="mu sm">{detail}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="row" style={{ gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
          <div className="doc">foto da fachada · enviada</div>
          <div className="doc">documentos · PDF</div>
          <div className="cardw" style={{ flex: 1, minWidth: 180, background: 'var(--pin0,#0f1411)' }}>
            <small className="mu">Avaliação de risco</small>
            <b className="bign" style={{ color: L.risk === 'Baixo' ? '#76BA1B' : '#ffc35c' }}>
              {L.risk}
            </b>
            <div className="mu sm">{L.riskNote}</div>
          </div>
        </div>
        <div className="row" style={{ gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
          <button className="b1" onClick={act.rejectStore}>
            Recusar
          </button>
          <button className="b1" onClick={act.requestDocs}>
            Pedir documento
          </button>
          <button className="b1 g" style={{ marginLeft: 'auto', height: 48, fontSize: 15 }} onClick={act.approveStore}>
            Aprovar e liberar a loja
          </button>
        </div>
      </div>
    </div>
  );
}
