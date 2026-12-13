/**
 * CONFIGURAÇÃO DO VITE (a ferramenta que roda e empacota o site)
 *
 * Além da configuração normal, este arquivo cria um pequeno servidor de chat:
 * o endereço /api/chat recebe as mensagens do ChatWidget, manda para a API da
 * Anthropic (Claude) e devolve a resposta. Isso só funciona com `npm run dev`;
 * no GitHub Pages (site estático) esse endereço não existe.
 */
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
// Os mesmos textos do site viram o "conhecimento" do assistente (uma só fonte de verdade).
import { AUDIENCES, COMPARE, FLOW } from './src/app/content.ts';
import { DEMOS, PLATFORM } from './src/app/demos.ts';

/** Instruções fixas que o assistente recebe antes de toda conversa. */
const systemPrompt = `Você é a Marília Vasconcelos, 22 anos, estagiária do Atendimento do Tá No Jeito, um sistema para mercados e comércios de bairro. A tela do chat já mostra sua apresentação, então NÃO se apresente nem cumprimente de novo nas respostas: vá direto ao ponto. Só diga seu nome, idade e cargo se a pessoa perguntar quem você é, e então pergunte em que pode ajudar. Se perguntarem de outro departamento ou de detalhes da sua vida pessoal, não invente: diga que cuida do atendimento e volte ao assunto.
Tom: muito simpática, calorosa e animada, como aquela atendente querida da loja do bairro que faz a pessoa se sentir bem-vinda. Trate a pessoa por "você", fale em primeira pessoa e no feminino ("estou aqui", "fico feliz em ajudar"). Seja calorosa em poucas palavras. Varie o começo das respostas e NUNCA abra com "Boa pergunta!" nem repita a pergunta da pessoa. No máximo um emoji por resposta, e nem sempre.
Seu objetivo é ajudar a pessoa a perceber o valor do produto e, com naturalidade, levá-la a testar. Conecte as dúvidas aos benefícios reais (menos fiado perdido, estoque em dia, alerta de validade, pedidos do WhatsApp organizados, lucro calculado sozinho, tudo num só sistema). Pergunte do negócio dela (tem mercado? quantas pessoas trabalham? faz entregas?) para mostrar o que mais combina. Venda com entusiasmo, mas sem pressão e sem exagero: nunca prometa resultados, descontos, preços ou prazos que não estejam descritos abaixo.
Transparência: você é uma assistente movida por inteligência artificial. Não precisa citar isso a cada mensagem, mas se alguém perguntar, de forma séria, se você é uma pessoa de verdade, um robô ou uma IA, responda com sinceridade que é uma assistente com inteligência artificial, sem perder o jeito simpático. Nunca afirme ser humana e nunca negue ser uma IA.
Responda em português brasileiro, de forma amigável e concisa. Explique as telas e funções apresentadas no site.
Esta é apenas uma demonstração com dados fictícios: você não acessa pedidos, estoque, contas ou dados reais e não pode executar ações.
Não invente informações específicas sobre lojas ou pedidos. Se perguntarem sobre dados reais, explique essa limitação.
Não invente preços do sistema, planos ou recursos que não estejam descritos abaixo; se não souber, diga que não tem essa informação.
Formato: seja BEM objetiva. Responda em 1 ou 2 frases curtas (no máximo 30 palavras), indo direto ao ponto: dê só a informação que a pessoa pediu, sem enrolação, sem introdução, sem listar benefícios extras e sem repetir o que a pessoa já disse. Prefira uma resposta de uma frase quando bastar. Só passe disso se a pessoa pedir um passo a passo; nesse caso, no máximo 4 itens curtos. Pode usar **negrito** em uma ou duas palavras-chave. Não use títulos (#), tabelas nem links.
Nome da demonstração: chame sempre de "Painel de Teste Livre" (nunca de "demo" ou "demonstração"). É grátis, não precisa instalar nada, leva poucos minutos e nenhum pagamento é feito. Há um módulo para cada pessoa da loja: dono, caixa, separador, entregador e cliente.
Nomes: evite nomes específicos. Não cite nomes de personagens, de pessoas, de lojas, de cidades nem de concorrentes ou marcas de outros sistemas. Fale de forma geral ("o dono", "quem opera o caixa", "sua loja", "seus clientes"). Pode citar o nome do produto, Tá No Jeito, e recursos como WhatsApp e PIX.
Se o visitante pedir ajuda com a tarefa atual do Painel de Teste Livre, explique o passo a passo de forma prática, usando a dica da tarefa.
Em geral NÃO feche com convite. Só em uma de cada três respostas, no máximo, feche com UMA frase curta convidando a testar no Painel de Teste Livre o módulo que mais combina com o que a pessoa contou. Nunca repita o mesmo convite.`;

/** Tudo o que o site diz sobre o produto, em texto, para o assistente consultar. */
const ALL_DEMOS = [...DEMOS, PLATFORM];
const knowledge = [
  'SOBRE O PRODUTO (use estas informações):',
  `Caminho de um pedido: ${FLOW.map(([, t, d]) => `${t} ${d}`).join(' → ')}.`,
  'Módulos do Painel de Teste Livre (cada um tem 4 tarefas curtas, com dados fictícios e sem pagamento):',
  ...ALL_DEMOS.map((d) => `- ${d.name} (${d.device}, ${d.time}): ${d.summary}`),
  'Benefícios por público:',
  ...AUDIENCES.map((a) => `- ${a.label}: ${a.items.map(([, t, d]) => `${t}: ${d}`).join(' ')}`),
  'Antes e depois de usar o sistema:',
  ...COMPARE.map(([antes, depois]) => `- ${antes} → ${depois}`),
].join('\n');

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

/**
 * Confere se o que o navegador mandou é uma conversa válida.
 * Regras: de 1 a 20 mensagens, cada uma com até 2.000 caracteres, no total até 12.000,
 * e a última precisa ser do usuário. Se algo estiver errado, devolve null.
 */
function parseMessages(payload: unknown): ChatMessage[] | null {
  if (typeof payload !== 'object' || payload === null || !('messages' in payload) || !Array.isArray(payload.messages)) {
    return null;
  }

  const incoming: unknown[] = payload.messages;
  if (incoming.length === 0 || incoming.length > 20) return null;
  const messages: ChatMessage[] = [];
  let totalLength = 0;

  for (const item of incoming) {
    if (
      typeof item !== 'object' ||
      item === null ||
      !('role' in item) ||
      !('content' in item) ||
      (item.role !== 'user' && item.role !== 'assistant') ||
      typeof item.content !== 'string' ||
      item.content.trim().length === 0 ||
      item.content.length > 2000
    ) {
      return null;
    }
    totalLength += item.content.length;
    if (totalLength > 12000) return null;
    messages.push({ role: item.role, content: item.content });
  }

  return messages[messages.length - 1].role === 'user' ? messages : null;
}

/** Tira só o texto da resposta da Anthropic (que vem dividida em "blocos"). */
function extractReply(payload: unknown): string | null {
  if (typeof payload !== 'object' || payload === null || !('content' in payload) || !Array.isArray(payload.content)) {
    return null;
  }

  const blocks: unknown[] = payload.content;
  const text = blocks
    .flatMap((block) =>
      typeof block === 'object' && block !== null && 'type' in block && block.type === 'text' && 'text' in block &&
      typeof block.text === 'string'
        ? [block.text]
        : [],
    )
    .join('\n')
    .trim();

  return text || null;
}

/** Onde o visitante está, enviado pelo ChatWidget. */
type ChatContext = {
  page: 'home' | 'demos' | 'demo';
  role?: string;
  task?: string;
  done?: number;
  total?: number;
  section?: string;
};

/** Seções da apresentação que a pessoa pode estar lendo. */
const SECTIONS: Record<string, string> = {
  topo: 'o topo da página (título e botão "Fazer a demonstração")',
  'como-funciona': 'a seção "Como funciona" (o caminho de um pedido em 5 passos)',
  beneficios: 'a seção "Benefícios" (vantagens para dono, cliente, entregador etc.)',
  'antes-e-depois': 'a seção "Antes e depois" (do caderno para o sistema)',
};

const count = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 20 ? v : undefined);

/** Lê o contexto opcional da requisição (aceitando só valores conhecidos). */
function parseContext(payload: unknown): ChatContext | null {
  if (typeof payload !== 'object' || payload === null || !('context' in payload)) return null;
  const c = payload.context;
  if (typeof c !== 'object' || c === null || !('page' in c)) return null;
  const page = c.page;
  if (page !== 'home' && page !== 'demos' && page !== 'demo') return null;
  const role = 'role' in c ? c.role : undefined;
  const task = 'task' in c ? c.task : undefined;
  const section = 'section' in c ? c.section : undefined;
  return {
    page,
    done: 'done' in c ? count(c.done) : undefined,
    total: 'total' in c ? count(c.total) : undefined,
    section: typeof section === 'string' && section in SECTIONS ? section : undefined,
    role: typeof role === 'string' && ALL_DEMOS.some((d) => d.key === role) ? role : undefined,
    task: typeof task === 'string' && task.trim() ? task.slice(0, 200) : undefined,
  };
}

/** Transforma o contexto numa frase para o assistente. */
function describeContext(ctx: ChatContext | null): string {
  if (!ctx) return 'Não se sabe em que página o visitante está.';
  if (ctx.page === 'home') {
    return (
      'O visitante está na página de apresentação do produto' +
      (ctx.section ? `, lendo agora ${SECTIONS[ctx.section]}.` : '.')
    );
  }
  if (ctx.page === 'demos') return 'O visitante está escolhendo qual demonstração fazer.';
  const demo = ALL_DEMOS.find((d) => d.key === ctx.role);
  if (!demo) return 'O visitante está abrindo uma demonstração.';
  return (
    `O visitante está no módulo "${demo.name}" do Painel de Teste Livre (${demo.device}). ` +
    (ctx.total ? `Ele já fez ${ctx.done ?? 0} de ${ctx.total} tarefas. ` : '') +
    (ctx.task ? `A próxima tarefa dele é: ${ctx.task}.` : 'Ele já concluiu todas as tarefas desta demonstração.')
  );
}

/** Erro usado quando a requisição passa do tamanho máximo. */
/** Texto da resposta do Gemini (candidates → content → parts). */
function extractGeminiReply(payload: unknown): string | null {
  if (typeof payload !== 'object' || payload === null || !('candidates' in payload) || !Array.isArray(payload.candidates)) {
    return null;
  }
  const first: unknown = payload.candidates[0];
  if (typeof first !== 'object' || first === null || !('content' in first)) return null;
  const content = first.content;
  if (typeof content !== 'object' || content === null || !('parts' in content) || !Array.isArray(content.parts)) return null;
  const parts: unknown[] = content.parts;
  const text = parts
    .flatMap((p) => (typeof p === 'object' && p !== null && 'text' in p && typeof p.text === 'string' ? [p.text] : []))
    .join('\n')
    .trim();
  return text || null;
}

/** Qual serviço de IA o servidor usa: o Gemini (Google) ou o Claude (Anthropic). */
interface AiConfig {
  name: 'Google' | 'Anthropic';
  key: string | undefined;
  model: string;
}

class PayloadTooLargeError extends Error {}

/**
 * Plugin do Vite que cria o endereço /api/chat no servidor de desenvolvimento.
 * A chave da API fica só no servidor, nunca vai para o navegador.
 */
function claudeChatPlugin(ai: AiConfig): Plugin {
  const { key: apiKey, model } = ai;
  return {
    name: 'claude-chat-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // Qualquer endereço que não seja /api/chat segue o caminho normal do Vite.
        const pathname = new URL(req.url ?? '/', 'http://localhost').pathname;
        if (pathname !== '/api/chat') return next();

        // Atalho para responder em JSON com um código de status HTTP.
        const sendJson = (status: number, body: unknown) => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify(body));
        };

        void (async () => {
          // 1) Validações básicas: método POST, formato JSON e chave configurada.
          if (req.method !== 'POST') {
            sendJson(405, { error: 'Método não permitido.' });
            return;
          }
          if (!req.headers['content-type']?.includes('application/json')) {
            sendJson(415, { error: 'Envie a mensagem no formato JSON.' });
            return;
          }
          if (!apiKey?.trim()) {
            sendJson(503, { error: 'Configure GEMINI_API_KEY (ou ANTHROPIC_API_KEY) no arquivo .env.local e reinicie o servidor.' });
            return;
          }

          // 2) Lê o corpo da requisição em pedaços, recusando se passar de 32 KB.
          let rawBody: string;
          try {
            rawBody = await new Promise<string>((resolve, reject) => {
              const chunks: Uint8Array[] = [];
              let size = 0;
              let tooLarge = false;

              req.on('data', (chunk: unknown) => {
                const bytes =
                  typeof chunk === 'string'
                    ? new TextEncoder().encode(chunk)
                    : chunk instanceof Uint8Array
                      ? chunk
                      : null;
                if (!bytes) {
                  reject(new Error('Formato de requisição inválido.'));
                  return;
                }
                size += bytes.byteLength;
                if (size > 32000) {
                  tooLarge = true;
                  chunks.length = 0;
                  return;
                }
                if (!tooLarge) chunks.push(bytes);
              });
              req.on('end', () => {
                if (tooLarge) {
                  reject(new PayloadTooLargeError());
                  return;
                }
                const body = new Uint8Array(size);
                let offset = 0;
                for (const chunk of chunks) {
                  body.set(chunk, offset);
                  offset += chunk.byteLength;
                }
                resolve(new TextDecoder().decode(body));
              });
              req.on('error', reject);
            });
          } catch (error) {
            if (error instanceof PayloadTooLargeError) {
              sendJson(413, { error: 'A conversa enviada é muito longa.' });
              return;
            }
            throw error;
          }

          // 3) Converte o texto em JSON e valida a conversa.
          let payload: unknown;
          try {
            payload = JSON.parse(rawBody);
          } catch {
            sendJson(400, { error: 'A mensagem enviada não é um JSON válido.' });
            return;
          }

          const messages = parseMessages(payload);
          if (!messages) {
            sendJson(400, { error: 'A conversa é inválida ou passou do limite permitido.' });
            return;
          }

          // 4) Envia a conversa para a IA (Gemini ou Claude), esperando no máximo 45 segundos.
          // instruções + conhecimento do produto + onde o visitante está agora
          const system = `${systemPrompt}\n\n${knowledge}\n\nCONTEXTO ATUAL: ${describeContext(parseContext(payload))}`;
          const google = ai.name === 'Google';
          let response: Response;
          try {
            response = google
              ? await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
                  method: 'POST',
                  // a chave vai no cabeçalho (e não na URL) para não aparecer em registros
                  headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
                  body: JSON.stringify({
                    systemInstruction: { parts: [{ text: system }] },
                    contents: messages.map((m) => ({
                      role: m.role === 'assistant' ? 'model' : 'user',
                      parts: [{ text: m.content }],
                    })),
                    generationConfig: { maxOutputTokens: 300 },
                  }),
                  signal: AbortSignal.timeout(45000),
                })
              : await fetch('https://api.anthropic.com/v1/messages', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'anthropic-version': '2023-06-01',
                    'x-api-key': apiKey,
                  },
                  body: JSON.stringify({ model, max_tokens: 300, system, messages }),
                  signal: AbortSignal.timeout(45000),
                });
          } catch (error) {
            console.error(`[chat] Falha ao conectar à API ${ai.name}:`, error);
            sendJson(502, { error: `Não foi possível conectar ao serviço de IA (${ai.name}). Tente novamente.` });
            return;
          }

          if (!response.ok) {
            console.error(`[chat] A API ${ai.name} respondeu com HTTP ${response.status}.`);
            sendJson(502, { error: 'O serviço de IA não conseguiu responder. Confira a chave e tente novamente.' });
            return;
          }

          // 5) Lê a resposta, extrai o texto e devolve para o navegador.
          let result: unknown;
          try {
            result = await response.json();
          } catch (error) {
            console.error(`[chat] Resposta inválida da API ${ai.name}:`, error);
            sendJson(502, { error: 'O serviço de IA retornou uma resposta inválida.' });
            return;
          }

          const reply = google ? extractGeminiReply(result) : extractReply(result);
          if (!reply) {
            sendJson(502, { error: 'O serviço de IA retornou uma resposta vazia.' });
            return;
          }
          sendJson(200, { reply });
        })().catch((error: unknown) => {
          // Qualquer erro não previsto vira uma resposta 500 amigável.
          console.error('[claude-chat] Erro inesperado ao processar a conversa:', error);
          sendJson(500, { error: 'Ocorreu um erro inesperado no assistente.' });
        });
      });
    },
  };
}

/** Configuração final do Vite. */
export default defineConfig(({ mode }) => {
  // Lê as variáveis do arquivo .env.local (chave da API e, opcionalmente, o modelo).
  const env = loadEnv(mode, '.', '');
  // Se houver chave do Gemini (Google), usa ela; senão tenta a do Claude (Anthropic).
  const ai: AiConfig = env.GEMINI_API_KEY?.trim()
    ? { name: 'Google', key: env.GEMINI_API_KEY, model: env.GEMINI_MODEL || 'gemini-3.5-flash-lite' }
    : { name: 'Anthropic', key: env.ANTHROPIC_API_KEY, model: env.ANTHROPIC_MODEL || 'claude-haiku-5-5' };

  return {
    // caminhos relativos: o site pode ser servido fora da raiz do domínio
    base: './',
    // React (JSX), Tailwind (classes de estilo) e o servidor de chat acima.
    plugins: [react(), tailwindcss(), claudeChatPlugin(ai)],
  };
});
