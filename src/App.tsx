import { useEffect } from 'react';
import { DemoPicker } from './app/DemoPicker';
import { DemoView } from './app/DemoView';
import { Landing } from './app/Landing';
import { useRoute } from './app/route';
import { MIGRATED_ROLES, useLegacy } from './bridge';
import { startLegacyOnce } from './legacy';
import { ReactStage } from './stage/ReactStage';

/**
 * Fluxo: apresentação (#/) → escolha da demonstração (#/demo) → uma demonstração (#/demo/dono).
 * As telas simuladas ainda vêm do código legado, que desenha em #stage dentro da DemoView.
 */
export function App() {
  const route = useRoute();
  const snap = useLegacy();
  const api = snap?.api;

  useEffect(() => {
    startLegacyOnce();
  }, []);

  // a rota manda: abrir #/demo/caixa troca o papel do legado para o caixa
  const wanted = route.name === 'demo' ? route.role : null;
  useEffect(() => {
    if (api && wanted && api.S.role !== wanted) api.setRole(wanted);
  }, [api, wanted]);

  const role = api?.S.role;
  const inDemo = route.name === 'demo' && role === wanted;
  // papel migrado e já passou da abertura → tela em React
  const reactStage = !!role && MIGRATED_ROLES.has(role) && !!api?.S.seen[role];

  return (
    <>
      {route.name === 'home' && <Landing />}
      {route.name === 'demos' && <DemoPicker api={api} />}
      <DemoView snap={snap} hidden={!inDemo} reactStage={snap && reactStage ? <ReactStage snap={snap} /> : null} />
    </>
  );
}
