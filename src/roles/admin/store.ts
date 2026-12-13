/**
 * ESTADO E AÇÕES DO PAINEL DA PLATAFORMA
 *
 * adminStore guarda o estado (começa com initialAdminState de data.ts).
 * adminActions(api) reúne tudo o que os botões fazem: cada ação altera o estado
 * e, quando for o caso, mostra um aviso (toast) e marca a tarefa da demonstração.
 */
import type { LegacyApi } from '../../bridge';
import { createStore, useStore } from '../../lib/store';
import {
  initialAdminState,
  QUICK_REPLIES,
  TICKET_REPLY,
  type AdminSettings,
  type AdminTab,
  type AuditEntry,
  type Period,
  type TicketFilter,
  type UserFilter,
} from './data';

/** Estado da central. Fica fora do componente para sobreviver à troca de papel. */
export const adminStore = createStore(initialAdminState);

export const useAdmin = () => useStore(adminStore);

const REPORT_TOASTS: Record<string, string> = {
  reemb: 'Cliente reembolsado no PIX',
  lote: 'Lote tirado de venda em todos os canais',
  adv: 'Loja advertida: 2 de 3 strikes',
  ouvir: 'Defesa registrada no caso',
  orient: 'Orientação enviada ao entregador',
  remav: 'Avaliação removida',
};

/** Tempo até a pessoa responder no chat do suporte. */
const REPLY_DELAY = 1400;

/**
 * Ações da central. Cada uma altera o estado e, fora do `update`,
 * conclui missões e mostra avisos, na mesma ordem do protótipo original.
 */
export function adminActions(api: LegacyApi) {
  const get = adminStore.get;
  const update = adminStore.update;

  /** Linha nova para o registro de auditoria (o relógio é o compartilhado do protótipo). */
  const audit = (action: string, where: string): AuditEntry => [
    api.tm().replace(/^\d+/, '16'),
    'Paulo H. · central',
    action,
    where,
  ];

  /** A pessoa do chamado responde depois de um tempo. */
  function replyLater(ticketId: string) {
    setTimeout(() => {
      update((d) => {
        d.tickets.find((t) => t.id === ticketId)?.messages.push({ from: 'in', text: TICKET_REPLY[ticketId] });
      });
    }, REPLY_DELAY);
  }

  return {
    setTab: (tab: AdminTab) => update((d) => void (d.tab = tab)),

    // ---- lojas
    selectStore: (i: number) => update((d) => void (d.storeSel = i)),
    approveStore() {
      const s = get().stores[get().storeSel];
      const entry = audit('Aprovou loja', s.name);
      update((d) => {
        d.stores.splice(d.storeSel, 1);
        d.approved++;
        d.storeSel = 0;
        d.log.unshift(entry);
      });
      api.mark('ad_loja');
      api.toast(s.name + ' aprovada e já pode vender');
    },
    rejectStore() {
      const s = get().stores[get().storeSel];
      const entry = audit('Recusou loja', s.name);
      update((d) => {
        d.stores.splice(d.storeSel, 1);
        d.storeSel = 0;
        d.log.unshift(entry);
      });
      api.toast(s.name + ' recusada · motivo enviado ao lojista');
    },
    requestDocs() {
      const s = get().stores[get().storeSel];
      update((d) => void (d.stores[d.storeSel].status = 'faltam docs'));
      api.toast('Pedido de documento enviado para ' + s.owner);
    },

    // ---- denúncias
    selectReport: (i: number) => update((d) => void (d.reportSel = i)),
    reportAction(act: string) {
      const r = get().reports[get().reportSel];
      const entry = act === 'adv' ? audit('Advertiu loja (' + r.id + ')', 'Mercado Avenida') : null;
      update((d) => {
        (d.reportActs[r.id] ??= {})[act] = true;
        if (entry) {
          d.strike = true;
          d.log.unshift(entry);
        }
      });
      api.toast(REPORT_TOASTS[act]);
    },
    resolveReport() {
      const r = get().reports[get().reportSel];
      const entry = audit('Resolveu denúncia ' + r.id, r.target.split('· ')[1] || r.target);
      update((d) => {
        d.resolved[r.id] = true;
        d.log.unshift(entry);
      });
      if (r.id === 'D-219') api.mark('ad_den');
      api.toast('Denúncia ' + r.id + ' resolvida');
    },

    // ---- suporte
    setTicketFilter: (f: TicketFilter) => update((d) => void (d.ticketFilter = f)),
    selectTicket: (i: number) => update((d) => void (d.ticketSel = i)),
    quickReply(i: number) {
      const t = get().tickets[get().ticketSel];
      update((d) => void d.tickets[d.ticketSel].messages.push({ from: 'me', text: QUICK_REPLIES[t.id][i][1] }));
      replyLater(t.id);
    },
    sendMessage(text: string) {
      const t = get().tickets[get().ticketSel];
      update((d) => void d.tickets[d.ticketSel].messages.push({ from: 'me', text }));
      replyLater(t.id);
    },
    resolveTicket() {
      const t = get().tickets[get().ticketSel];
      const entry = audit('Resolveu chamado', t.name);
      update((d) => {
        d.ticketDone[t.id] = true;
        d.log.unshift(entry);
      });
      if (t.type === 'LOJISTA') api.mark('ad_sup');
      api.toast('Chamado resolvido');
    },

    // ---- financeiro
    setPeriod(p: Period) {
      update((d) => void (d.period = p));
      api.mark('ad_fin');
    },
    exportReport() {
      const entry = audit('Exportou relatório financeiro', 'central');
      update((d) => void d.log.unshift(entry));
      api.toast('Relatório exportado (simulação)');
    },
    sendReminder(i: number) {
      update((d) => void (d.reminders[i] = true));
      api.toast('Lembrete enviado pelo WhatsApp e e-mail');
    },

    // ---- usuários
    setUserFilter: (f: UserFilter) => update((d) => void (d.userFilter = f)),
    setUserQuery: (q: string) => update((d) => void (d.userQuery = q)),
    toggleUser(i: number) {
      const u = get().users[i];
      const blocking = u.status === 'ativo';
      const entry = audit(blocking ? 'Bloqueou usuário' : 'Desbloqueou usuário', u.name);
      update((d) => {
        const x = d.users[i];
        x.status = blocking ? 'bloqueado' : 'ativo';
        x.note = blocking ? 'bloqueado pela central' : '';
        d.log.unshift(entry);
      });
      if (!blocking) api.mark('ad_usr');
    },

    // ---- entregadores
    approveCourier(i: number) {
      const c = get().couriers[i];
      if (!c.ok) {
        api.toast('CNH vencida: não dá para aprovar');
        return;
      }
      const entry = audit('Aprovou entregador', c.name);
      update((d) => {
        d.couriers[i].status = 'aprovado';
        d.log.unshift(entry);
      });
      api.mark('ad_ent');
      api.toast(c.name + ' aprovado: já pode ficar online');
    },
    rejectCourier(i: number) {
      const c = get().couriers[i];
      const entry = audit('Recusou entregador', c.name);
      update((d) => {
        d.couriers[i].status = 'recusado';
        d.log.unshift(entry);
      });
      api.toast('Motivo enviado para ' + c.name);
    },

    // ---- auditoria e LGPD
    completePrivacy(i: number) {
      const x = get().privacy[i];
      const entry = audit(
        x.type === 'Excluir' ? 'Concluiu exclusão de dados (LGPD)' : 'Concluiu correção de dados (LGPD)',
        x.who,
      );
      update((d) => {
        d.privacy[i].status = 'concluído';
        d.log.unshift(entry);
      });
      api.mark('ad_lgpd');
      api.toast('Pedido concluído e titular avisado');
    },

    // ---- configurações
    stepSetting: (k: keyof AdminSettings, delta: number) =>
      update((d) => {
        d.settings[k] = Math.max(0, d.settings[k] + delta);
        d.settingsSaved = false;
      }),
    toggleSetting: (k: keyof AdminSettings) =>
      update((d) => {
        d.settings[k] = d.settings[k] ? 0 : 1;
        d.settingsSaved = false;
      }),
    saveSettings() {
      const entry = audit('Alterou configurações da plataforma', 'central');
      update((d) => {
        d.settingsSaved = true;
        d.log.unshift(entry);
      });
      api.mark('ad_cfg');
      api.toast('Configurações salvas e registradas na auditoria');
    },
  };
}

export type AdminActions = ReturnType<typeof adminActions>;
