/**
 * INICIALIZADOR DO CÓDIGO LEGADO
 *
 * O "legado" (app.js) é o protótipo antigo, em JavaScript puro, que ainda desenha
 * a maior parte das telas simuladas. Este arquivo liga ele e entrega a "ponte"
 * (bridge) para que ele consiga avisar o React quando algo mudar.
 */
import { bridge } from '../bridge';
import { startLegacy } from './app.js';

// Marca se o legado já foi iniciado.
let started = false;

/** Liga o código legado (uma vez só, mesmo no StrictMode do React). */
export function startLegacyOnce(): void {
  if (started) return;
  started = true;
  startLegacy(bridge);
}

// O legado registra ouvintes globais e não sabe se desmontar:
// ao editar app.js durante o desenvolvimento, recarrega a página inteira.
if (import.meta.hot) {
  import.meta.hot.accept('./app.js', () => location.reload());
}
