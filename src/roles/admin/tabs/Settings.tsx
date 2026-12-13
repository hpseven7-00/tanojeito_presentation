/** ABA "CONFIGURAÇÕES": regras de negócio (comissão, taxas, raio) e chaves liga/desliga. */
import type { AdminSettings, AdminState } from '../data';
import type { AdminActions } from '../store';

type Key = keyof AdminSettings;

/** [chave, nome, descrição, unidade, passo] */
const NUMBERS: [Key, string, string, string, number][] = [
  ['com', 'Comissão sobre pedidos online', 'app e WhatsApp · balcão não paga', '%', 1],
  ['can', 'Tarifa de cancelamento', 'depois que a loja começa a separar', '%', 5],
  ['tol', 'Tolerância da mensalidade', 'antes de bloquear recursos extras', ' dias', 1],
  ['raio', 'Raio padrão de entrega', 'a loja pode mudar', ' km', 1],
  ['pts', 'Pontos por R$ 1 gasto', 'programa de fidelidade', '', 1],
];

/** [chave, nome, descrição] */
const SWITCHES: [Key, string, string][] = [
  ['mfa', 'Verificação em 2 etapas obrigatória', 'para lojistas e funcionários'],
  ['aud', 'Avisar o dono sobre ações sensíveis', 'permissões, cancelamentos, exportações'],
  ['man', 'Modo manutenção', 'mostra aviso no app e pausa pedidos'],
];

function Label({ name, desc }: { name: string; desc: string }) {
  return (
    <div style={{ flex: 1 }}>
      <b>{name}</b>
      <div className="mu sm">{desc}</div>
    </div>
  );
}

/** Regras de negócio e opções da plataforma. */
export function Settings({ s, act }: { s: AdminState; act: AdminActions }) {
  const C = s.settings;

  return (
    <div className="g2">
      <div className="cardw">
        <b>Regras de negócio</b>
        <p className="mu sm">Valores de simulação: a equipe decide os reais.</p>
        {NUMBERS.map(([k, name, desc, unit, step]) => (
          <div key={k} className="cfr">
            <Label name={name} desc={desc} />
            <div className="qty sm2">
              <button aria-label="Menos" onClick={() => act.stepSetting(k, -step)}>
                −
              </button>
              <b style={{ minWidth: 52 }}>
                {C[k]}
                {unit}
              </b>
              <button aria-label="Mais" onClick={() => act.stepSetting(k, step)}>
                +
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="cardw">
        <b>Plataforma</b>
        {SWITCHES.map(([k, name, desc]) => (
          <div key={k} className="cfr">
            <Label name={name} desc={desc} />
            <button className={C[k] ? 'tg on' : 'tg'} aria-label={name} onClick={() => act.toggleSetting(k)}>
              <i />
            </button>
          </div>
        ))}
        {!!C.man && (
          <div className="troco dk" style={{ background: 'rgba(255,138,112,.15)', color: '#ffb3a3' }}>
            Atenção: com o modo manutenção ligado, nenhum pedido novo entra.
          </div>
        )}
        <button className="b1 g" style={{ width: '100%', marginTop: 14 }} onClick={act.saveSettings}>
          {s.settingsSaved ? 'Alterações salvas ✓' : 'Salvar alterações'}
        </button>
      </div>
    </div>
  );
}
