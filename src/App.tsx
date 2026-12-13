/**
 * COMPONENTE PRINCIPAL (App)
 *
 * Decide qual página aparece de acordo com o endereço (rota) e liga o
 * código legado, que é quem desenha as telas simuladas (caixa, entregador etc.).
 */
import { useEffect } from 'react';
import { DemoPicker } from './app/DemoPicker'; // página "escolha uma demonstração"
import { DemoView } from './app/DemoView'; // página de uma demonstração aberta
import { Landing } from './app/Landing'; // página inicial de apresentação
import { ChatWidget, type ChatContext } from './app/ChatWidget'; // botão flutuante do assistente (chat)
import { useRoute } from './app/route'; // lê a rota atual a partir do # da URL
import { MIGRATED_ROLES, useLegacy } from './bridge'; // ponte entre React e código antigo
import { startLegacyOnce } from './legacy'; // liga o código antigo uma única vez
import { ReactStage } from './stage/ReactStage'; // palco das telas já reescritas em React

/**
 * Fluxo: apresentação (#/) → escolha da demonstração (#/demo) → uma demonstração (#/demo/dono).
 * As telas simuladas ainda vêm do código legado, que desenha em #stage dentro da DemoView.
 */
export function App() {
  // Rota atual: 'home', 'demos' ou 'demo' (com o papel escolhido).
  const route = useRoute();
  // "Foto" do estado do código legado; o componente redesenha quando ele muda.
  const snap = useLegacy();
  // Funções e dados que o legado expõe (pode ser null enquanto ele ainda não iniciou).
  const api = snap?.api;

  // Ao montar o App pela primeira vez, inicia o código legado.
  useEffect(() => {
    startLegacyOnce();
  }, []);

  // a rota manda: abrir #/demo/caixa troca o papel do legado para o caixa
  const wanted = route.name === 'demo' ? route.role : null;
  useEffect(() => {
    if (api && wanted && api.S.role !== wanted) api.setRole(wanted);
  }, [api, wanted]);

  // Papel que o legado está mostrando agora.
  const role = api?.S.role;
  // Só mostra a demonstração quando a rota é de demo E o legado já trocou para o papel certo.
  const inDemo = route.name === 'demo' && role === wanted;
  // papel migrado e já passou da abertura → tela em React
  const reactStage = !!role && MIGRATED_ROLES.has(role) && !!api?.S.seen[role];

  // O que o assistente precisa saber: a página e, numa demonstração, a próxima tarefa.
  const tasks = inDemo && api ? api.MS[api.S.role] : [];
  const nextTask = tasks.find((m) => !api!.S.done.has(m[0]));
  const chatContext: ChatContext = {
    done: inDemo ? tasks.filter((m) => api!.S.done.has(m[0])).length : undefined,
    total: inDemo ? tasks.length : undefined,
    page: route.name,
    role: inDemo ? role : undefined,
    task: nextTask ? `${nextTask[1]}${nextTask[2] ? ` (${nextTask[2]})` : ''}` : undefined,
  };

  return (
    <>
      {/* Página inicial (apresentação do produto) */}
      {route.name === 'home' && <Landing />}
      {/* Página com os cartões para escolher qual demonstração fazer */}
      {route.name === 'demos' && <DemoPicker api={api} />}
      {/* A demonstração fica sempre montada (o legado precisa do #stage), só escondida fora da rota */}
      <DemoView snap={snap} hidden={!inDemo} reactStage={snap && reactStage ? <ReactStage snap={snap} /> : null} />
      {/* Chat do assistente, disponível em todas as páginas */}
      <ChatWidget context={chatContext} />
    </>
  );
}
