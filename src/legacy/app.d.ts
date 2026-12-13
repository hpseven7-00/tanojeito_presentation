/**
 * Tipos do app.js para o TypeScript: avisa que app.js exporta startLegacy(bridge).
 * (O app.js é JavaScript puro, então o TypeScript precisa desta "descrição".)
 */
import type { LegacyBridge } from '../bridge';

/** Inicia o protótipo legado. Deve ser chamado uma única vez, com o DOM do React já montado. */
export function startLegacy(bridge: LegacyBridge): void;
