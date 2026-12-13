/**
 * PALCO REACT
 *
 * Área onde aparecem as telas simuladas que já foram reescritas em React.
 * Hoje só a "Plataforma" (painel administrativo, papel 'ad') está aqui;
 * os outros papéis ainda são desenhados pelo código legado no #stage.
 */
import { useLayoutEffect, useRef, type PointerEvent } from 'react';
import type { LegacySnapshot } from '../bridge';
import { AdminPanel } from '../roles/admin/AdminPanel';

/** Última entrada animada (para não repetir ao voltar a um papel já aberto). */
let lastEnter = 0;

/** Onda de toque nos botões do palco (mesmo efeito do palco legado). */
function ripple(e: PointerEvent<HTMLElement>) {
  const t = e.target as HTMLElement;
  // Não aplica o efeito dentro de áreas marcadas com .dkscr.
  if (t.closest('.dkscr')) return;
  // Descobre qual botão foi tocado (ignora se não for botão ou se estiver desabilitado).
  const b = t.closest('button');
  if (!b || b.disabled || !e.currentTarget.contains(b)) return;
  // Calcula o tamanho e a posição do círculo a partir do ponto clicado.
  const r = b.getBoundingClientRect();
  const d = Math.max(r.width, r.height) * 1.4;
  const w = document.createElement('span');
  const sp = document.createElement('span');
  w.className = 'ripw';
  sp.className = 'rip';
  sp.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  w.appendChild(sp);
  // O círculo precisa de um botão "posicionado" para ficar no lugar certo.
  if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
  b.appendChild(w);
  // Remove o círculo quando a animação termina.
  setTimeout(() => w.remove(), 560);
}

/**
 * Palco dos papéis já migrados para React. Fica ao lado do palco legado (#stage)
 * e só um dos dois aparece por vez. O id #rstage recebe as mesmas regras de CSS.
 */
export function ReactStage({ snap }: { snap: LegacySnapshot }) {
  const { api, enterSeq } = snap;
  const ref = useRef<HTMLElement>(null);

  // animação de entrada logo depois da tela de abertura
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || enterSeq === lastEnter) return;
    lastEnter = enterSeq;
    // Tira a classe, força o navegador a recalcular (offsetWidth) e põe de novo:
    // é o truque para reiniciar uma animação CSS.
    el.classList.remove('enter');
    void el.offsetWidth;
    el.classList.add('enter');
  }, [enterSeq]);

  return (
    <section className="stage" id="rstage" ref={ref} onPointerDown={ripple}>
      {/* Papel 'ad' (Plataforma) → painel administrativo em React */}
      {api.S.role === 'ad' && <AdminPanel api={api} />}
    </section>
  );
}
