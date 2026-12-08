/**
 * @file owner-app.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief App of the owner: shared context, screen choice, menus and global overlays.
 */

import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { AppContext } from './app-context.js';
import { Header } from './components/header.jsx';
import { Icon } from './components/icon.jsx';
import { NavBar } from './components/nav-bar.jsx';
import { NoticeBell, markKey } from './components/notice-bell.jsx';
import { ProfileButton } from './components/profile-button.jsx';
import { ScannerOverlay } from './components/scanner-overlay.jsx';
import { SideMenu } from './components/side-menu.jsx';
import { Toast } from './components/toast.jsx';
import { PIECE_STATUS } from './data/catalog.js';
import { createInventory } from './data/inventory.js';
import { useLiveData } from './data/live-data.js';
import { useProfile } from './data/profile.js';
import { OWNER_CATALOG_KEY, codesOfSaleRoute, useCatalogSync, useResellerCatalogsSync } from './data/public-catalog.js';
import { createResellers } from './data/resellers.js';
import { BoxAdd } from './screens/box-add.jsx';
import { Home } from './screens/home.jsx';
import { Labels } from './screens/labels.jsx';
import { PieceEdit } from './screens/piece-edit.jsx';
import { PieceView } from './screens/piece-view.jsx';
import { Pieces } from './screens/pieces.jsx';
import { Profile } from './screens/profile.jsx';
import { Purchase } from './screens/purchase.jsx';
import { Reports } from './screens/reports.jsx';
import { ResellerEdit } from './screens/reseller-edit.jsx';
import { ResellerView } from './screens/reseller-view.jsx';
import { Resellers } from './screens/resellers.jsx';
import { Sale } from './screens/sale.jsx';
import { Settlement } from './screens/settlement.jsx';
import { goBack, navigate } from './services/router.js';
import { useMessage } from './services/use-message.js';

const SEEN_KEY = 'bellezza-notices-seen';

// Side menu and bottom bar section of the first part of each path.
const SECTIONS = { pecas: 'pieces', peca: 'pieces', revendedoras: 'resellers', revendedora: 'resellers', relatorios: 'reports', perfil: 'profile' };

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Chooses the screen for the current route.
 *
 * @param route - current route with parts and params
 * @return object with the screen element, the nav section (or null to hide the bar), the side menu section and canGoBack
 */
function chooseScreen(route) {
  const [first, second, third] = route.parts;
  const choice = pickScreen(route, first, second, third);
  choice.menu = first ? SECTIONS[first] || null : 'home';
  return choice;
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Finds the screen element for the parts of the route.
 *
 * @param route - current route with parts and params
 * @param first - first part of the path
 * @param second - second part of the path
 * @param third - third part of the path
 * @return object with the screen element, the nav section and canGoBack
 */
function pickScreen(route, first, second, third) {
  if (first === 'pecas') return { screen: <Pieces />, section: 'pieces', canGoBack: false };
  if (first === 'peca' && second && third === 'editar') return { screen: <PieceEdit key={second} code={second} />, section: null, canGoBack: true };
  if (first === 'peca' && second) return { screen: <PieceView key={second} code={second} />, section: 'pieces', canGoBack: true };
  if (first === 'vender') {
    const codes = [route.params.get('peca'), ...codesOfSaleRoute(route)].filter(Boolean);
    return { screen: <Sale key={codes.join(',')} initialCodes={codes} />, section: null, canGoBack: true };
  }
  if (first === 'compra') return { screen: <Purchase />, section: null, canGoBack: true };
  if (first === 'etiquetas') {
    const codes = (route.params.get('pecas') || '').split(',').filter(Boolean);
    return { screen: <Labels purchaseId={route.params.get('compra')} codes={codes} />, section: null, canGoBack: true };
  }
  if (first === 'revendedoras') return { screen: <Resellers />, section: 'resellers', canGoBack: false };
  if (first === 'revendedora' && second === 'nova') return { screen: <ResellerEdit />, section: null, canGoBack: true };
  if (first === 'revendedora' && second && third === 'editar') return { screen: <ResellerEdit key={second} id={second} />, section: null, canGoBack: true };
  if (first === 'revendedora' && second && third === 'colocar') return { screen: <BoxAdd key={second} id={second} />, section: null, canGoBack: true };
  if (first === 'revendedora' && second && third === 'acerto') return { screen: <Settlement key={second} id={second} />, section: null, canGoBack: true };
  if (first === 'revendedora' && second) return { screen: <ResellerView key={second} id={second} />, section: 'resellers', canGoBack: true };
  if (first === 'relatorios') return { screen: <Reports />, section: 'reports', canGoBack: false };
  if (first === 'perfil') return { screen: <Profile />, section: 'profile', canGoBack: false };
  return { screen: <Home />, section: 'home', canGoBack: false };
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Reads the sale marks the owner already saw on this device.
 *
 * @return set of mark keys
 */
function readSeen() {
  try {
    const saved = JSON.parse(localStorage.getItem(SEEN_KEY));
    return new Set(Array.isArray(saved) ? saved : []);
  } catch (error) {
    return new Set();
  }
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the owner app.
 *
 * @param storage - storage object
 * @param user - signed in user
 * @param route - current route
 * @return app element
 */
export function OwnerApp({ storage, user, route }) {
  const { message, showMessage, closeMessage } = useMessage();
  const [scanning, setScanning] = useState(false);
  const [seen, setSeen] = useState(readSeen);
  const data = useLiveData(storage, showLoadError);
  const profile = useProfile(storage, user, null, showLoadError, showSaveError);
  const piecesRef = useRef(data.piecesByCode);
  piecesRef.current = data.piecesByCode;

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Marks every current sale mark as seen. Marks that no longer exist are forgotten.
   */
  function markNoticesSeen() {
    const keys = [];
    data.itemsByReseller.forEach((items) => items.filter((item) => item.soldAt).forEach((item) => keys.push(markKey(item))));
    localStorage.setItem(SEEN_KEY, JSON.stringify(keys));
    setSeen(new Set(keys));
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Warns that the cloud refused a write.
   */
  function showSaveError() {
    showMessage('Não deu para salvar na nuvem. Confira se está na conta da dona.');
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Warns that the screens stopped receiving updates from the cloud.
   */
  function showLoadError() {
    showMessage('O app parou de receber os dados da nuvem. Feche e abra o app de novo.');
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Gives the latest data of a piece, also inside callbacks created earlier.
   *
   * @param code - code of the piece
   * @return piece, or undefined when it does not exist
   */
  function getPiece(code) {
    return piecesRef.current.get(code);
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Opens the piece read by the camera or typed in the side menu.
   *
   * @param code - code read or typed
   * @return text shown under the camera when the piece does not exist
   */
  function openScanned(code) {
    if (!data.piecesByCode.has(code)) return 'Não achei a peça ' + code + '.';
    setScanning(false);
    navigate('/peca/' + code);
    return '';
  }

  const inventory = useMemo(() => createInventory(storage, showSaveError), [storage]);
  const resellers = useMemo(() => createResellers(storage, showSaveError), [storage]);
  const stockPieces = useMemo(() => data.pieces.filter((piece) => piece.status === PIECE_STATUS.STOCK), [data.pieces]);
  const catalog = useCatalogSync(storage, OWNER_CATALOG_KEY, stockPieces, data.loaded, showSaveError);
  useResellerCatalogsSync(storage, data.itemsByReseller, data.loaded, showSaveError);

  useEffect(() => {
    if (data.loaded) resellers.fillPhotoIds(data.itemsByReseller, data.piecesByCode);
  }, [data.loaded, data.itemsByReseller, data.piecesByCode]);

  const { screen, section, menu, canGoBack } = chooseScreen(route);
  const testMode = storage.mode === 'local';
  const context = { data, inventory, resellers, storage, user, profile, catalog, stockPieces, showMessage, getPiece };

  return (
    <AppContext.Provider value={context}>
      <div class="app">
        <Header canGoBack={canGoBack} testMode={testMode}>
          <NoticeBell seen={seen} onSeen={markNoticesSeen} />
          <ProfileButton />
        </Header>
        <SideMenu current={menu} onCode={openScanned} onScan={() => setScanning(true)} testMode={testMode} bell={<NoticeBell seen={seen} onSeen={markNoticesSeen} />} />
        <div class="content">
          {canGoBack && <button class="desktop-back" onClick={goBack}><Icon name="back" />Voltar</button>}
          {screen}
        </div>
        {section && <NavBar current={section} onScan={() => setScanning(true)} />}
        <Toast message={message} onClose={closeMessage} />
        {scanning && <ScannerOverlay title="Escaneie a etiqueta" onCode={openScanned} onClose={() => setScanning(false)} />}
      </div>
    </AppContext.Provider>
  );
}
