/**
 * PONTO DE ENTRADA DO SITE
 *
 * É o primeiro arquivo que roda no navegador (o index.html chama este arquivo).
 * Ele pega a <div id="root"> do index.html e desenha o componente <App> dentro dela.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Carrega todos os estilos do site (Tailwind + CSS das telas antigas).
import './styles/index.css';
import { App } from './App';

// Cria a "raiz" do React na <div id="root"> e desenha o App.
// O StrictMode é um modo de desenvolvimento que ajuda a achar erros
// (ele roda alguns efeitos duas vezes de propósito; não muda nada em produção).
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
