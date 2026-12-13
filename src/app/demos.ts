/**
 * LISTA DE DEMONSTRAÇÕES
 *
 * Dados de cada demonstração (nome, personagem, aparelho, tempo...) usados nos
 * cartões da escolha e no topo da página da demonstração.
 */
import type { RoleKey } from '../bridge';

/** Dados de uma demonstração. */
export interface Demo {
  key: RoleKey;
  name: string;
  /** quem o visitante interpreta */
  who: string;
  /** título da tela da demonstração */
  headline: string;
  summary: string;
  icon: string;
  device: string;
  time: string;
  /** monitor (true) ou celular (false) */
  wide: boolean;
}

/** Demonstrações oferecidas, na ordem pensada para o lojista: o dono primeiro. */
export const DEMOS: Demo[] = [
  {
    key: 'dn',
    name: 'Dono da loja',
    who: 'Você é o Raimundo, dono da Mercearia do Bairro.',
    headline: 'Comande a loja de um só painel',
    summary: 'Lucro do mês, promoções, compra sugerida pela IA e fiado num só painel.',
    icon: 'monitoring',
    device: 'Painel web',
    time: '4 min',
    wide: true,
  },
  {
    key: 'cx',
    name: 'Caixa',
    who: 'Você é a Josi, operadora do caixa 02.',
    headline: 'Seja o caixa por um turno',
    summary: 'Abra o caixa, passe as compras, receba em dinheiro e feche o turno.',
    icon: 'point_of_sale',
    device: 'Programa de caixa',
    time: '4 min',
    wide: true,
  },
  {
    key: 'sep',
    name: 'Separador',
    who: 'Você é o Pedro, que monta os pedidos do app.',
    headline: 'Separe e embale um pedido do app',
    summary: 'Pegue os itens na ordem dos corredores, embale e entregue ao entregador.',
    icon: 'inventory_2',
    device: 'Tablet da separação',
    time: '3 min',
    wide: true,
  },
  {
    key: 'ent',
    name: 'Entregador',
    who: 'Você é o Carlos, entregador parceiro.',
    headline: 'Faça uma entrega do começo ao fim',
    summary: 'Aceite uma corrida, entregue com o código do cliente e veja seus ganhos.',
    icon: 'two_wheeler',
    device: 'App do entregador',
    time: '3 min',
    wide: false,
  },
  {
    key: 'cli',
    name: 'Cliente',
    who: 'Você é um cliente do bairro, com o celular na mão.',
    headline: 'Faça uma compra sem gastar nada',
    summary: 'Escolha um mercado, monte o carrinho, pague no PIX e acompanhe o pedido.',
    icon: 'shopping_cart',
    device: 'App do cliente',
    time: '3 min',
    wide: false,
  },
];

/** Visão interna da equipe Tá No Jeito: fora da lista principal, com link discreto. */
export const PLATFORM: Demo = {
  key: 'ad',
  name: 'Plataforma',
  who: 'Você é da equipe Tá No Jeito, que cuida de todas as lojas.',
  headline: 'Cuide de todas as lojas',
  summary: 'Aprovação de lojas, denúncias e suporte aos lojistas.',
  icon: 'admin_panel_settings',
  device: 'Painel da plataforma',
  time: '4 min',
  wide: true,
};

/** Acha a demonstração de um papel (se não achar na lista, é a Plataforma). */
export const demoOf = (k: RoleKey): Demo => DEMOS.find((d) => d.key === k) ?? PLATFORM;
