# Tá No Jeito — protótipo navegável

Protótipo de uma plataforma de compras em mercados de bairro, com seis papéis:
cliente, caixa, separador, motoboy, dono da loja e plataforma (Super Admin).
Todos os dados são fictícios.

## Como rodar

```bash
npm install
npm run dev       # desenvolvimento em http://localhost:5173
npm run build     # checa os tipos e gera a versão final em dist/
npm run preview   # serve a pasta dist/
```

## Assistente Claude (desenvolvimento local)

O botão de conversa aparece no canto inferior direito. Para habilitar respostas:

1. Crie uma chave de API no console da Anthropic.
2. Copie `.env.example` para `.env.local` e coloque a chave em `ANTHROPIC_API_KEY`.
3. Reinicie o servidor de desenvolvimento (`npm run dev`).

A chave fica no servidor local e não deve ser colocada no código do navegador nem compartilhada. O uso da API pode gerar custos na conta Anthropic. A integração deste protótipo funciona no servidor Vite de desenvolvimento; para publicar o chatbot, configure um endpoint de backend/serverless protegido e não exponha a chave.

## Stack

React 19, TypeScript e Vite.

## Migração em andamento

O protótipo nasceu como um único HTML com JavaScript puro, guardado intacto em
`original/prototipo-original.html` para servir de referência. Ele está sendo
passado para React **um papel de cada vez**. Enquanto isso, o código antigo
convive com o novo.

| Parte | Situação |
| --- | --- |
| Painel lateral (papéis, missões, questionário) | React (`src/shell`) |
| Plataforma (Super Admin) | React (`src/roles/admin`) |
| Cliente, Caixa, Separador, Motoboy, Dono | ainda no legado (`src/legacy/app.js`) |
| Telas de abertura, página "Por que ter" | ainda no legado |

### Como as duas partes conversam

- `src/legacy/app.js` é o código antigo, carregado uma vez por `src/legacy/index.ts`.
  Ele é dono do estado global `S` e desenha no palco `#stage`.
- `src/bridge.ts` é a ponte. O legado entrega ao React o estado, as missões e
  algumas funções (`mark`, `toast`, `setRole`…) e avisa quando algo muda.
- O palco React (`#rstage`, em `src/stage/ReactStage.tsx`) fica ao lado do palco
  legado, e só um dos dois aparece por vez. O CSS que mira `#stage` foi duplicado
  para `#rstage`.

### Para migrar mais um papel

1. Criar `src/roles/<papel>/` com os dados, o store (`src/lib/store.ts`) e os componentes.
2. Incluir o papel em `MIGRATED_ROLES` (`src/bridge.ts`) e no `ReactStage`.
3. Apagar do legado o código desse papel.
4. Comparar com `original/prototipo-original.html`: as mesmas ações devem dar o mesmo resultado.

O CSS em `src/styles/legacy.css` é o do protótipo original e continua valendo para as telas novas.
