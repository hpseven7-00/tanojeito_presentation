/*
 * DADOS DO PAINEL DA PLATAFORMA
 * Tipos (formato de cada dado) + valores iniciais fictícios: lojas para aprovar,
 * denúncias, chamados de suporte, usuários, entregadores, auditoria e configurações.
 * Não tem lógica: para mudar um dado de exemplo, mude aqui.
 */
/** Dados fictícios da central da plataforma (Super Admin). */

export type AdminTab = 'ver' | 'loja' | 'den' | 'sup' | 'fin' | 'usr' | 'ent' | 'aud' | 'cfg' | 'perfil';

export interface StoreApplication {
  name: string;
  city: string;
  kind: string;
  since: string;
  status: 'analisando' | 'faltam docs' | 'novo';
  initials: string;
  color: string;
  owner: string;
  plan: string;
  /** [item, detalhe, conferido] */
  checks: [string, string, boolean][];
  risk: 'Baixo' | 'Médio';
  riskNote: string;
}

export interface Report {
  id: string;
  title: string;
  target: string;
  by: string;
  severity: 'Grave' | 'Média' | 'Baixa';
  age: string;
  status: string;
  text: string;
  checked: string;
  /** [id, rótulo] das ações possíveis */
  actions: [string, string][];
}

export type ChatMessage =
  | { from: 'in' | 'me'; text: string }
  | { from: 'diag'; text: string };

export type TicketType = 'LOJISTA' | 'CLIENTE' | 'ENTREGADOR';

export interface Ticket {
  id: string;
  name: string;
  type: TicketType;
  title: string;
  sub: string;
  deadline: string;
  meta: string;
  messages: ChatMessage[];
}

export interface User {
  name: string;
  type: string;
  city: string;
  status: 'ativo' | 'bloqueado';
  note?: string;
}

export interface Courier {
  name: string;
  city: string;
  checks: string[];
  /** documentos em ordem (pode ser aprovado) */
  ok: boolean;
  status: 'aguardando' | 'aprovado' | 'recusado';
}

export interface PrivacyRequest {
  type: 'Excluir' | 'Exportar' | 'Corrigir';
  who: string;
  status: string;
}

/** [quando, quem, ação, onde] */
export type AuditEntry = [string, string, string, string];

export interface AdminSettings {
  com: number;
  can: number;
  tol: number;
  raio: number;
  pts: number;
  man: number;
  mfa: number;
  aud: number;
}

export type Period = 'semana' | 'mes' | 'ano';
export type TicketFilter = 'Todos' | 'Lojistas' | 'Clientes' | 'Entregadores';
export type UserFilter = 'Todos' | 'Cliente' | 'Lojista' | 'Entregador' | 'Bloqueados';

export interface AdminState {
  tab: AdminTab;
  period: Period;
  stores: StoreApplication[];
  storeSel: number;
  approved: number;
  reports: Report[];
  reportSel: number;
  /** ações já feitas em cada denúncia */
  reportActs: Record<string, Record<string, true>>;
  resolved: Record<string, true>;
  /** a loja do D-219 já levou a 2ª advertência */
  strike: boolean;
  tickets: Ticket[];
  ticketSel: number;
  ticketFilter: TicketFilter;
  ticketDone: Record<string, true>;
  users: User[];
  userQuery: string;
  userFilter: UserFilter;
  couriers: Courier[];
  privacy: PrivacyRequest[];
  log: AuditEntry[];
  settings: AdminSettings;
  settingsSaved: boolean;
  /** lembretes de mensalidade já enviados */
  reminders: Record<number, true>;
}

export const initialAdminState: AdminState = {
  tab: 'ver',
  period: 'mes',
  stores: [
    {
      name: 'Açougue Boi Gordo', city: 'Balsas', kind: 'açougue', since: 'há 2 h', status: 'analisando', initials: 'BG', color: '#ff8a70',
      owner: 'Sr. Valdemar', plan: 'Essencial',
      checks: [
        ['CNPJ ativo', 'consulta automática · comércio de carnes', true],
        ['Dados bancários e PIX', 'titular confere com o CNPJ', true],
        ['Endereço no mapa', 'bate com o CNPJ · área atendida', true],
        ['Licença sanitária', 'exigida para carnes · conferir validade', false],
      ],
      risk: 'Baixo', riskNote: 'CNPJ com 6 anos, sem denúncias, dados conferem.',
    },
    {
      name: 'Farmácia Popular do Povo', city: 'Riachão', kind: 'farmácia', since: 'há 1 dia', status: 'faltam docs', initials: 'FP', color: '#8fb4ff',
      owner: 'Dra. Helena', plan: 'Premium',
      checks: [
        ['CNPJ ativo', 'atividade: comércio de medicamentos', true],
        ['Dados bancários e PIX', 'titular confere', true],
        ['Autorização da Anvisa', 'documento não enviado', false],
        ['Farmacêutico responsável', 'CRF não informado', false],
      ],
      risk: 'Médio', riskNote: 'Faltam 2 documentos obrigatórios para farmácia.',
    },
    {
      name: 'Mercadinho Dois Irmãos', city: 'Tasso Fragoso', kind: 'mercearia', since: 'há 3 h', status: 'novo', initials: 'DI', color: '#ffc35c',
      owner: 'Jairo e Jânio', plan: 'Essencial',
      checks: [
        ['CNPJ ativo', 'comércio varejista de alimentos', true],
        ['Dados bancários e PIX', 'titular confere', true],
        ['Endereço no mapa', 'área atendida', true],
        ['Fotos da loja', 'fachada e prateleiras', true],
      ],
      risk: 'Baixo', riskNote: 'Tudo confere. Primeira loja da cidade no plano.',
    },
    {
      name: 'Hortifruti Sol Nascente', city: 'Balsas', kind: 'hortifruti', since: 'há 5 h', status: 'novo', initials: 'SN', color: '#ACDF87',
      owner: 'Dona Cida', plan: 'Em teste',
      checks: [
        ['CNPJ ativo', 'MEI · comércio de frutas', true],
        ['Dados bancários e PIX', 'conta em nome da titular', true],
        ['Endereço no mapa', 'bate com o CNPJ', true],
        ['Fotos da loja', 'enviadas', true],
      ],
      risk: 'Baixo', riskNote: 'MEI ativo há 2 anos, sem pendências.',
    },
  ],
  storeSel: 0,
  approved: 0,
  reports: [
    {
      id: 'D-219', title: 'Produto vencido à venda', target: 'Loja · Mercado Avenida', by: 'Cliente · com foto', severity: 'Grave', age: '35 min', status: 'Em análise',
      text: '"Comprei um iogurte pelo app e chegou com a validade de 2 dias atrás." · pedido #5112 · cliente Patrícia',
      checked: 'O lote vendido estava vencido desde 08/12. A loja ignorou 2 alertas de validade.',
      actions: [['reemb', 'Reembolsar cliente'], ['lote', 'Tirar o lote de venda'], ['adv', 'Advertir a loja']],
    },
    {
      id: 'D-218', title: 'Entregador grosseiro', target: 'Entregador · R. Lima', by: 'Cliente', severity: 'Média', age: '3 h', status: 'Aguardando defesa',
      text: '"Ele reclamou alto porque eu demorei 2 minutos para descer." · pedido #5079',
      checked: 'Primeira reclamação do entregador em 214 entregas. Nota média 4,7.',
      actions: [['ouvir', 'Registrar defesa'], ['orient', 'Enviar orientação']],
    },
    {
      id: 'D-217', title: 'Avaliação falsa', target: 'Avaliação em loja', by: 'Lojista', severity: 'Baixa', age: '1 dia', status: 'Aberta',
      text: '"Essa pessoa nunca comprou aqui e deu nota 1." · Padaria Pão Quente',
      checked: 'A conta que avaliou não tem nenhum pedido na loja.',
      actions: [['remav', 'Remover avaliação']],
    },
  ],
  reportSel: 0,
  reportActs: {},
  resolved: {},
  strike: false,
  tickets: [
    {
      id: 'PQ', name: 'Padaria Pão Quente', type: 'LOJISTA', title: 'Impressora não imprime pedido', sub: 'Padaria Pão Quente · Balsas', deadline: '22 min',
      meta: 'Plano Premium · cliente desde mar/2026 · 3 chamados no ano',
      messages: [
        { from: 'in', text: 'Boa tarde! Os pedidos do app chegam no painel, mas não saem na impressora desde o almoço.' },
        { from: 'diag', text: 'impressora "Cozinha-01" sem resposta desde 12:47. A internet da loja está ok.' },
      ],
    },
    {
      id: 'CL', name: 'Rita Barbosa', type: 'CLIENTE', title: 'PIX pago e pedido não confirmou', sub: 'Pedido #5098 · Riachão', deadline: '31 min',
      meta: 'Cliente desde jan/2026 · 1 chamado no ano',
      messages: [
        { from: 'in', text: 'Paguei o PIX faz 20 minutos e o pedido ainda está como aguardando pagamento.' },
        { from: 'diag', text: 'PIX recebido às 14:12, confirmação travada na fila do banco.' },
      ],
    },
    {
      id: 'EN', name: 'R. Lima', type: 'ENTREGADOR', title: 'Repasse da semana', sub: 'dúvida sobre o valor recebido', deadline: '2 h',
      meta: 'Entregador desde ago/2025',
      messages: [
        { from: 'in', text: 'O repasse veio R$ 18,00 a menos do que eu calculei.' },
        { from: 'diag', text: '2 corridas canceladas pelo cliente pagaram 50% (regra a definir).' },
      ],
    },
    {
      id: 'SP', name: 'Mercadinho São Pedro', type: 'LOJISTA', title: 'Como emitir NFC-e?', sub: 'Mercadinho São Pedro', deadline: '3 h',
      meta: 'Plano Essencial · cliente desde out/2026',
      messages: [{ from: 'in', text: 'Comprei o certificado digital. E agora, como ligo a nota fiscal no caixa?' }],
    },
  ],
  ticketSel: 0,
  ticketFilter: 'Todos',
  ticketDone: {},
  users: [
    { name: 'Maria de Jesus', type: 'Cliente', city: 'Balsas', status: 'ativo' },
    { name: 'Raimundo Alves', type: 'Lojista', city: 'Balsas', status: 'ativo' },
    { name: 'Josi Ferreira', type: 'Funcionária', city: 'Balsas', status: 'ativo' },
    { name: 'Antônio Reis', type: 'Cliente', city: 'Riachão', status: 'bloqueado', note: '5 tentativas de senha erradas' },
    { name: 'Carlos Mendes', type: 'Entregador', city: 'Balsas', status: 'ativo' },
    { name: 'Lúcia Prado', type: 'Contadora', city: 'Balsas', status: 'ativo' },
    { name: 'Pedro Santos', type: 'Funcionário', city: 'Balsas', status: 'ativo' },
    { name: 'Conta suspeita 4471', type: 'Cliente', city: '—', status: 'bloqueado', note: 'cadastro com dados falsos' },
  ],
  userQuery: '',
  userFilter: 'Todos',
  couriers: [
    { name: 'Diego Matos', city: 'Balsas', checks: ['CNH categoria A válida', 'Foto com documento', 'Moto: Honda Pop 110'], ok: true, status: 'aguardando' },
    { name: 'Rafael Sousa', city: 'Riachão', checks: ['CNH vencida em 10/2026', 'Foto com documento', 'Moto: Yamaha Factor'], ok: false, status: 'aguardando' },
    { name: 'Bianca Lopes', city: 'Balsas', checks: ['CNH categoria A válida', 'Foto com documento', 'Bicicleta elétrica'], ok: true, status: 'aguardando' },
  ],
  privacy: [
    { type: 'Excluir', who: 'cliente de Balsas', status: 'vence em 9 dias' },
    { type: 'Exportar', who: 'cliente de Riachão', status: 'enviado' },
    { type: 'Corrigir', who: 'lojista de Carolina', status: 'vence em 12 dias' },
  ],
  log: [
    ['16:32', 'Paulo H. · central', 'Advertiu loja (D-216)', 'Mercado Avenida'],
    ['15:58', 'Raimundo · dono', 'Mudou permissões de 1 funcionário', 'Mercearia do Bairro'],
    ['15:41', 'Sistema', 'Bloqueou login após 5 tentativas', 'conta de cliente'],
    ['14:12', 'Lúcia · contadora', 'Exportou relatório financeiro', 'Mercearia do Bairro'],
    ['11:05', 'Camila · central', 'Consultou dados de cliente (chamado S-881)', 'suporte'],
    ['09:20', 'Paulo H. · central', 'Aprovou loja', 'Verde Vida'],
  ],
  settings: { com: 4, can: 20, tol: 15, raio: 5, pts: 1, man: 0, mfa: 1, aud: 1 },
  settingsSaved: false,
  reminders: {},
};

/** Respostas prontas do suporte: [rótulo do botão, mensagem enviada]. */
export const QUICK_REPLIES: Record<string, [string, string][]> = {
  PQ: [
    ['Reiniciar impressora', 'Oi! Vi aqui que a impressora parou de responder às 12:47. Pode desligar da tomada por 10 segundos e ligar de novo? Enquanto isso, liguei o aviso sonoro no painel para nenhum pedido passar.'],
    ['Enviar tutorial', 'Te mandei um vídeo de 1 minuto mostrando como reconectar a impressora no painel.'],
  ],
  CL: [
    ['Liberar pedido', 'Encontrei seu PIX das 14:12. Já liberei o pedido manualmente para a loja, ele está em separação.'],
    ['Pedir comprovante', 'Pode me mandar o comprovante do PIX? Vou conferir com o banco.'],
  ],
  EN: [
    ['Explicar repasse', 'As 2 corridas canceladas pelo cliente pagam 50% do valor. Por isso a diferença de R$ 18,00.'],
    ['Abrir revisão', 'Abri uma revisão do seu repasse. Em até 1 dia útil te respondo.'],
  ],
  SP: [
    ['Passo a passo NFC-e', 'É só ir em Configurações → Nota fiscal → Enviar certificado. Depois faço um teste com você.'],
    ['Agendar ligação', 'Posso te ligar amanhã às 9h para configurarmos juntos?'],
  ],
};

/** O que cada pessoa responde depois que o suporte escreve. */
export const TICKET_REPLY: Record<string, string> = {
  PQ: 'Voltou! Imprimiu os 3 que estavam parados. Obrigada!',
  CL: 'Apareceu aqui! Muito obrigada.',
  EN: 'Ah, entendi. Valeu!',
  SP: 'Deu certo, a primeira nota saiu!',
};

export const TAB_TITLES: Record<AdminTab, string> = {
  perfil: 'Meu perfil',
  ver: 'Visão geral da plataforma',
  loja: 'Aprovação de lojas',
  den: 'Denúncias e moderação',
  sup: 'Suporte',
  fin: 'Financeiro da plataforma',
  usr: 'Usuários',
  ent: 'Entregadores',
  aud: 'Auditoria, segurança e LGPD',
  cfg: 'Configurações',
};

/** Multiplicador dos valores financeiros por período, e o rótulo do botão. */
export const PERIODS: Record<Period, [factor: number, label: string]> = {
  semana: [0.23, 'Semana'],
  mes: [1, 'Dezembro'],
  ano: [9.4, 'Ano'],
};

export const ADMIN_PROFILE = {
  name: 'Paulo Henrique',
  initials: 'PH',
  title: 'Super Administrador · Tá No Jeito',
  since: 'acesso total à plataforma',
  stats: [
    ['Lojas ativas', '1.284'],
    ['Chamados hoje', '38'],
    ['Alertas críticos', '0'],
  ] as [string, string][],
  phone: '(99) 99231-0045',
  email: 'paulo.henrique@tanojeito.com.br',
  notifications: [
    ['loja', 'Novas lojas para aprovar'],
    ['den', 'Denúncias graves'],
    ['sis', 'Status dos sistemas'],
  ] as [string, string][],
};
