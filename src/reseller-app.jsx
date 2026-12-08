/**
 * @file reseller-app.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief App of a reseller: her box, where she marks sales, her balance and her profile.
 */

import { useMemo } from 'preact/hooks';
import { AppContext } from './app-context.js';
import { Header } from './components/header.jsx';
import { ResellerNav } from './components/reseller-nav.jsx';
import { Toast } from './components/toast.jsx';
import { useResellerData } from './data/reseller-data.js';
import { summarizeBox } from './data/box-math.js';
import { codesOfSaleRoute, useCatalogSync } from './data/public-catalog.js';
import { createResellerSales } from './data/reseller-sales.js';
import { useProfile } from './data/profile.js';
import { MyBalance } from './screens/reseller/my-balance.jsx';
import { MyBox } from './screens/reseller/my-box.jsx';
import { Profile } from './screens/profile.jsx';
import { useMessage } from './services/use-message.js';

// Tab of the first part of each path. Any other path opens the box.
const TABS = { saldo: 'balance', perfil: 'profile' };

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
  const boxData = useResellerData(storage, resellerId, showLoadError);
  const sales = useMemo(() => createResellerSales(storage, resellerId, showSaveError), [storage, resellerId]);
  const profile = useProfile(storage, user, resellerId, showLoadError, showSaveError);
  const available = useMemo(() => summarizeBox(boxData.items, boxData.box).available, [boxData.items, boxData.box]);
  const catalog = useCatalogSync(storage, resellerId, available, boxData.loaded, showSaveError);
  const tab = TABS[route.parts[0]] || 'box';
  const saleCodes = codesOfSaleRoute(route);
  const context = { storage, user, resellerId, boxData, sales, profile, catalog, showMessage };

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Warns that the screens stopped receiving updates from the cloud.
   */
  function showLoadError() {
    showMessage('O app parou de receber os dados. Feche e abra o app de novo.');
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Warns that the cloud refused a write.
   */
  function showSaveError() {
    showMessage('Não deu para salvar na nuvem. Confira a internet.');
  }

  return (
    <AppContext.Provider value={context}>
      <div class="app reseller-app">
        <Header testMode={storage.mode === 'local'} />
        <div class="content">
          {tab === 'balance' && <MyBalance />}
          {tab === 'profile' && <Profile />}
          {tab === 'box' && <MyBox key={saleCodes.join(',')} initialCodes={saleCodes} />}
        </div>
        <ResellerNav current={tab} />
        <Toast message={message} onClose={closeMessage} />
      </div>
    </AppContext.Provider>
  );
}
