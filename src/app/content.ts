/**
 * TEXTOS DA PÁGINA DE APRESENTAÇÃO
 *
 * Só dados, nenhuma lógica: para mudar um texto da página inicial, mude aqui.
 * Os ícones são nomes da fonte Material Symbols (ex.: 'shopping_cart').
 */

/** Seção "Como funciona": os 5 passos do pedido. [ícone, título, texto] */
export const FLOW: [icon: string, title: string, text: string][] = [
  ['shopping_cart', 'Cliente pede', 'pelo app ou pelo WhatsApp'],
  ['point_of_sale', 'Caixa recebe', 'no balcão ou na retirada'],
  ['inventory_2', 'Separador monta', 'na ordem dos corredores'],
  ['two_wheeler', 'Entregador leva', 'com código de entrega'],
  ['monitoring', 'Dono acompanha', 'tudo num só painel'],
];

/** Seção "Antes e depois": [como é hoje, como fica com o sistema] */
export const COMPARE: [before: string, after: string][] = [
  ['Caderno de fiado que some e ninguém entende', 'Fiado digital com limite, saldo e lembrete'],
  ['Planilha de estoque desatualizada', 'Estoque atualizado a cada venda'],
  ['Produto vencendo na prateleira', 'Alerta de validade e promoção do lote'],
  ['Pedido do WhatsApp anotado no papel', 'Robô monta o pedido e manda para a separação'],
  ['Compra no "acho que precisa"', 'Compra sugerida pela IA com 3 fornecedores'],
  ['Sem saber o lucro do mês', 'Lucro líquido calculado automaticamente'],
];

/** Um público da seção "Benefícios" (uma aba). */
export interface Audience {
  key: string;
  label: string;
  icon: string;
  title: string;
  items: [icon: string, title: string, text: string][];
}

/** Abas da seção "Benefícios", cada uma com seus cartões. */
export const AUDIENCES: Audience[] = [
  {
    key: 'dono',
    label: 'Dono',
    icon: 'storefront',
    title: 'Venda mais, perca menos e tenha o controle da loja na palma da mão.',
    items: [
      ['dark_mode', 'Vende 24 horas', 'A loja recebe pedidos pelo app e pelo WhatsApp mesmo de portas fechadas.'],
      ['smart_toy', 'WhatsApp automático', 'O robô monta o pedido, informa preço e prazo. Você para de responder mensagem por mensagem.'],
      ['inventory_2', 'Estoque que se atualiza sozinho', 'Cada venda, no balcão ou no app, baixa o estoque na hora.'],
      ['alarm', 'Alerta de validade', 'Avisa o que vai vencer e sugere uma promoção antes de virar prejuízo.'],
      ['psychology', 'Compras sugeridas pela IA', 'Calcula o que repor e compara três fornecedores para você escolher.'],
      ['payments', 'Financeiro de verdade', 'Faturamento, custos e lucro líquido do mês, não só "quanto entrou no caixa".'],
    ],
  },
  {
    key: 'cli',
    label: 'Cliente',
    icon: 'shopping_bag',
    title: 'Comprar no mercado do bairro fica tão fácil quanto num grande aplicativo.',
    items: [
      ['balance', 'Compara preços', 'Vê o total do carrinho em cada loja, já com frete, e escolhe a melhor.'],
      ['chat', 'App ou WhatsApp', 'Quem não quer baixar nada pede pelo WhatsApp, com o mesmo preço.'],
      ['shopping_bag', 'Entrega ou retirada', 'Recebe em casa ou retira na loja com um código de 4 números.'],
      ['location_on', 'Acompanha em tempo real', 'Sabe quando o pedido foi separado, quando saiu e quanto falta.'],
      ['account_balance_wallet', 'Paga como quiser', 'PIX, cartão, dinheiro com troco ou fiado.'],
      ['replay', 'Repete a compra do mês', 'Um toque refaz a lista de sempre.'],
    ],
  },
  {
    key: 'eq',
    label: 'Equipe',
    icon: 'groups',
    title: 'Menos papel, menos grito no corredor, mais pedido saindo certo.',
    items: [
      ['bolt', 'Caixa mais rápido', 'Busca por nome ou código, atalhos e várias vendas abertas ao mesmo tempo.'],
      ['map', 'Lista na ordem dos corredores', 'O separador anda menos: gelados por último.'],
      ['swap_horiz', 'Troca aprovada pelo cliente', 'Acabou um item? O cliente aprova a troca no chat.'],
      ['notifications_active', 'Aviso de pedido novo', 'Chegou pedido, toca no tablet. Nada fica esquecido.'],
    ],
  },
  {
    key: 'ent',
    label: 'Entregador',
    icon: 'two_wheeler',
    title: 'Mais corridas, menos tempo parado e ganho transparente.',
    items: [
      ['route', 'Corridas agrupadas em rota', 'Vários pedidos próximos numa só saída.'],
      ['paid', 'Ganho claro antes de aceitar', 'Valor, distância e forma de pagamento aparecem antes.'],
      ['pin', 'Entrega com código', 'O código do cliente confirma a entrega certa e evita contestação.'],
      ['sos', 'Botão de problema', 'Cliente ausente ou endereço errado: o sistema orienta o que fazer.'],
    ],
  },
];

/** Ferramentas que o sistema substitui (aparecem riscadas). */
export const TOOLS = ['PDV', 'Planilha de estoque', 'Caderno de fiado', 'Atendimento no WhatsApp', 'App de delivery', 'Relatórios'];

/** Seção de confiança (LGPD, registro, suporte). [ícone, título, texto] */
export const TRUST: [icon: string, title: string, text: string][] = [
  ['gavel', 'De acordo com a LGPD', 'Dados pessoais tratados conforme a lei, com pedidos de correção e exclusão.'],
  ['receipt_long', 'Registro de tudo', 'Quem cancelou, quem deu desconto, quem abriu o caixa: fica gravado.'],
  ['support_agent', 'Suporte oficial', 'Atendimento do Tá No Jeito para lojas, clientes e entregadores.'],
];
