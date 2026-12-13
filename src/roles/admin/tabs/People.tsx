/** ABAS "USUÁRIOS" e "ENTREGADORES": busca, filtros, bloqueio e aprovação de cadastros. */
import type { AdminState, User, UserFilter } from '../data';
import type { AdminActions } from '../store';
import { Chip, Kpi, Tag } from '../ui';

const USER_FILTERS: UserFilter[] = ['Todos', 'Cliente', 'Lojista', 'Entregador', 'Bloqueados'];

/** Tira acentos e caixa, para a busca ignorar "Antônio" × "antonio". */
const normalize = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function matchesFilter(u: User, f: UserFilter) {
  if (f === 'Todos') return true;
  if (f === 'Bloqueados') return u.status === 'bloqueado';
  return u.type.startsWith(f.slice(0, 5)); // "Clien" pega Cliente; "Lojis", Lojista…
}

/** Usuários de todos os tipos, com busca e bloqueio. */
export function Users({ s, act }: { s: AdminState; act: AdminActions }) {
  const q = normalize(s.userQuery);
  const list = s.users.filter((u) => matchesFilter(u, s.userFilter) && (!q || normalize(u.name).includes(q)));

  return (
    <>
      <div className="kpis">
        <Kpi label="Clientes" value="143.200" />
        <Kpi label="Lojistas" value="1.284" />
        <Kpi label="Funcionários das lojas" value="3.912" />
        <Kpi label="Entregadores" value="1.310" />
      </div>
      <div className="cardw">
        <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <input
            className="inp dk"
            style={{ maxWidth: 260, height: 42, fontSize: 15 }}
            placeholder="Buscar por nome"
            value={s.userQuery}
            onChange={(e) => act.setUserQuery(e.target.value)}
          />
          {USER_FILTERS.map((f) => (
            <Chip key={f} on={s.userFilter === f} onClick={() => act.setUserFilter(f)}>
              {f}
            </Chip>
          ))}
        </div>
        <div className="tw">
          <table className="tbl">
            <tbody>
              <tr>
                <th>Nome</th>
                <th>Tipo</th>
                <th>Cidade</th>
                <th>Situação</th>
                <th></th>
              </tr>
              {list.length ? (
                list.map((u) => {
                  const i = s.users.indexOf(u);
                  const active = u.status === 'ativo';
                  return (
                    <tr key={u.name}>
                      <td>
                        <b>{u.name}</b>
                        {u.note && <div className="mu sm">{u.note}</div>}
                      </td>
                      <td>{u.type}</td>
                      <td className="mu">{u.city}</td>
                      <td>
                        <Tag tone={active ? 'x-gr' : 'x-rd'}>{u.status}</Tag>
                      </td>
                      <td className="r">
                        <Chip onClick={() => act.toggleUser(i)}>{active ? 'Bloquear' : 'Desbloquear'}</Chip>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="mu">
                    Ninguém encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

const TOP_COURIERS: [string, string, number, string][] = [
  ['Carlos Mendes', 'Mercearia do Bairro', 128, '4,9'],
  ['Joana Lima', 'Bom Preço', 121, '4,9'],
  ['Marcos Vieira', 'Açougue Central', 109, '4,8'],
  ['Tiago Rocha', 'Hortifruti Verde', 97, '4,8'],
];

/** Entregadores: cadastros para aprovar e ranking da semana. */
export function Couriers({ s, act }: { s: AdminState; act: AdminActions }) {
  return (
    <>
      <div className="kpis">
        <Kpi dark label="Online agora" value="462" note="de 1.310 cadastrados" />
        <Kpi label="Em rota" value="318" note="2.140 entregas hoje" />
        <Kpi label="Nota média" value="4,8 ★" note="últimos 30 dias" />
        <Kpi label="Tempo médio" value="24 min" note="da loja até o cliente" />
      </div>
      <div className="g2">
        <div className="cardw">
          <b>Cadastros aguardando aprovação</b>
          {s.couriers.map((e, i) => (
            <div key={e.name} className="entc">
              <div className="row">
                <b>{e.name}</b>
                <span className="mu sm" style={{ marginLeft: 8 }}>
                  {e.city}
                </span>
                <Tag
                  tone={e.status === 'aprovado' ? 'x-gr' : e.status === 'recusado' ? 'x-rd' : 'x-yl'}
                  style={{ marginLeft: 'auto' }}
                >
                  {e.status}
                </Tag>
              </div>
              <div className="row sm" style={{ gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                {e.checks.map((c) => (
                  <Tag key={c} tone={/vencida/.test(c) ? 'x-rd' : ''}>
                    {c}
                  </Tag>
                ))}
              </div>
              {e.status === 'aguardando' && (
                <div className="row" style={{ gap: 8, marginTop: 8 }}>
                  <Chip onClick={() => act.rejectCourier(i)}>Recusar</Chip>
                  <Chip on onClick={() => act.approveCourier(i)}>
                    Aprovar
                  </Chip>
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="cardw">
          <b>Melhores da semana</b>
          <div className="tw">
            <table className="tbl">
              <tbody>
                <tr>
                  <th>Entregador</th>
                  <th className="r">Entregas</th>
                  <th className="r">Nota</th>
                </tr>
                {TOP_COURIERS.map(([name, store, n, rating]) => (
                  <tr key={name}>
                    <td>
                      <b>{name}</b>
                      <div className="mu sm">{store}</div>
                    </td>
                    <td className="r">{n}</td>
                    <td className="r">{rating} ★</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
