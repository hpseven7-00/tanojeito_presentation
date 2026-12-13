/** ABA "SUPORTE": chamados de lojistas, clientes e entregadores, com chat e respostas prontas. */
import { useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { QUICK_REPLIES, type AdminState, type TicketFilter, type TicketType } from '../data';
import type { AdminActions } from '../store';
import { Chip, Tag } from '../ui';

const FILTERS: TicketFilter[] = ['Todos', 'Lojistas', 'Clientes', 'Entregadores'];
const FILTER_TYPE: Record<Exclude<TicketFilter, 'Todos'>, TicketType> = {
  Lojistas: 'LOJISTA',
  Clientes: 'CLIENTE',
  Entregadores: 'ENTREGADOR',
};
const typeTone = (t: TicketType) => (t === 'LOJISTA' ? 'x-bl' : t === 'ENTREGADOR' ? 'x-pu' : '');

/** Chamados de lojistas, clientes e entregadores, com chat. */
export function Support({ s, act }: { s: AdminState; act: AdminActions }) {
  const T = s.tickets[s.ticketSel];
  const done = !!s.ticketDone[T.id];
  const visible = s.tickets.filter((x) => s.ticketFilter === 'Todos' || FILTER_TYPE[s.ticketFilter] === x.type);
  const [draft, setDraft] = useState('');
  const chatRef = useRef<HTMLDivElement>(null);

  // a conversa sempre mostra a mensagem mais recente
  useLayoutEffect(() => {
    const c = chatRef.current;
    if (c) c.scrollTop = c.scrollHeight;
  }, [T.id, T.messages.length]);

  function send(e: FormEvent) {
    e.preventDefault();
    const v = draft.trim();
    if (!v) return;
    act.sendMessage(v);
    setDraft('');
  }

  return (
    <div className="g2" style={{ gridTemplateColumns: 'minmax(0,.9fr) minmax(0,1.4fr)' }}>
      <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
        <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
          {FILTERS.map((f) => (
            <Chip key={f} on={s.ticketFilter === f} onClick={() => act.setTicketFilter(f)}>
              {f}
            </Chip>
          ))}
        </div>
        {visible.map((x) => {
          const i = s.tickets.indexOf(x);
          const ok = !!s.ticketDone[x.id];
          return (
            <button key={x.id} className={i === s.ticketSel ? 'cardw lc on' : 'cardw lc'} onClick={() => act.selectTicket(i)}>
              <div className="row" style={{ gap: 8 }}>
                <Tag tone={typeTone(x.type)}>{x.type}</Tag>
                <b style={{ flex: 1 }}>{x.title}</b>
                <Tag tone={ok ? 'x-gr' : 'x-yl'}>{ok ? 'resolvido' : x.deadline}</Tag>
              </div>
              <div className="mu sm">{x.sub}</div>
            </button>
          );
        })}
        <div className="cardw row" style={{ gap: 22 }}>
          <div>
            <small className="mu">1ª resposta</small>
            <b className="bign" style={{ fontSize: 24 }}>
              8 min
            </b>
          </div>
          <div>
            <small className="mu">Resolvidos hoje</small>
            <b className="bign" style={{ fontSize: 24 }}>
              {214 + Object.keys(s.ticketDone).length}
            </b>
          </div>
          <div>
            <small className="mu">Satisfação</small>
            <b className="bign g2c" style={{ fontSize: 24 }}>
              94%
            </b>
          </div>
        </div>
      </div>

      <div className="cardw" style={{ display: 'flex', flexDirection: 'column', minHeight: 420 }}>
        <div className="row" style={{ gap: 12 }}>
          <div className="avt" style={{ background: '#ffc35c', width: 46, height: 46, fontSize: 15 }}>
            {T.id}
          </div>
          <div>
            <b>{T.name}</b>
            <div className="mu sm">{T.meta}</div>
          </div>
          <Tag tone={done ? 'x-gr' : 'x-yl'} style={{ marginLeft: 'auto' }}>
            {done ? 'resolvido' : 'prazo: ' + T.deadline}
          </Tag>
        </div>
        <div className="chat2" ref={chatRef}>
          {T.messages.map((m, k) =>
            m.from === 'diag' ? (
              <div key={k} className="m2 diag">
                <b>Diagnóstico automático:</b> {m.text}
              </div>
            ) : (
              <div key={k} className={`m2 ${m.from}`}>
                {m.text}
              </div>
            ),
          )}
        </div>
        {done ? (
          <div className="troco dk">Chamado resolvido. {T.name} vai receber a pesquisa de satisfação.</div>
        ) : (
          <>
            <div className="row" style={{ gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
              {QUICK_REPLIES[T.id].map(([label], i) => (
                <Chip key={label} onClick={() => act.quickReply(i)}>
                  {label}
                </Chip>
              ))}
            </div>
            {/* id="adf": o CSS estica o campo com #adf .inp */}
            <form className="row" id="adf" style={{ gap: 8, marginTop: 10 }} onSubmit={send}>
              <input
                className="inp dk"
                placeholder="Escrever resposta..."
                autoComplete="off"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <button className="b1">Enviar</button>
              <button type="button" className="b1 g" onClick={act.resolveTicket}>
                Resolver chamado
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
