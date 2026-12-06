/**
 * @file reseller-app.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief App of a reseller: her box, where she marks sales, and her balance.
 */

import { useMemo } from 'preact/hooks';
import { AppContext } from './app-context.js';
import { Header } from './components/header.jsx';
import { ResellerNav } from './components/reseller-nav.jsx';
import { Toast } from './components/toast.jsx';
import { useResellerData } from './data/reseller-data.js';
import { createResellerSales } from './data/reseller-sales.js';
import { MyBalance } from './screens/reseller/my-balance.jsx';
import { MyBox } from './screens/reseller/my-box.jsx';
import { useMessage } from './services/use-message.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the reseller app.
 *
 * @param storage - storage object
 * @param user - signed in user
 * @param resellerId - id of the reseller
 * @param route - current route
 * @return app element
 */
export function ResellerApp({ storage, user, resellerId, route }) {
  const { message, showMessage, closeMessage } = useMessage();
  const boxData = useResellerData(storage, resellerId, () => showMessage('O app parou de receber os dados. Feche e abra o app de novo.'));
  const sales = useMemo(
    () => createResellerSales(storage, resellerId, () => showMessage('Não deu para salvar na nuvem. Confira a internet.')),
    [storage, resellerId]
  );
  const onBalance = route.parts[0] === 'saldo';
  const context = { storage, user, resellerId, boxData, sales, showMessage };

  return (
    <AppContext.Provider value={context}>
      <div class="app reseller-app">
        <Header testMode={storage.mode === 'local'} />
        <div class="content">
          {onBalance ? <MyBalance /> : <MyBox />}
        </div>
        <ResellerNav current={onBalance ? 'balance' : 'box'} />
        <Toast message={message} onClose={closeMessage} />
      </div>
    </AppContext.Provider>
  );
}
