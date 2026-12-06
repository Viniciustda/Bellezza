/**
 * @file app.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Root of the app: access control, shared context, screen choice and global overlays.
 */

import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { AppContext } from './app-context.js';
import { Header } from './components/header.jsx';
import { Icon } from './components/icon.jsx';
import { NavBar } from './components/nav-bar.jsx';
import { ScannerOverlay } from './components/scanner-overlay.jsx';
import { SideMenu } from './components/side-menu.jsx';
import { Toast } from './components/toast.jsx';
import { createInventory } from './data/inventory.js';
import { useLiveData } from './data/live-data.js';
import { openStorage } from './data/storage.js';
import { AccessScreen } from './screens/access-screen.jsx';
import { Home } from './screens/home.jsx';
import { Labels } from './screens/labels.jsx';
import { PieceEdit } from './screens/piece-edit.jsx';
import { PieceView } from './screens/piece-view.jsx';
import { Pieces } from './screens/pieces.jsx';
import { Purchase } from './screens/purchase.jsx';
import { Sale } from './screens/sale.jsx';
import { goBack, navigate, useRoute } from './services/router.js';

// Convention: time a message stays on screen, longer when it offers to undo.
const MESSAGE_MS = 4000;
const UNDO_MESSAGE_MS = 7000;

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
  choice.menu = first === 'pecas' || first === 'peca' ? 'pieces' : first ? null : 'home';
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
  if (first === 'vender') return { screen: <Sale initialCode={route.params.get('peca')} />, section: null, canGoBack: true };
  if (first === 'compra') return { screen: <Purchase />, section: null, canGoBack: true };
  if (first === 'etiquetas') {
    const codes = (route.params.get('pecas') || '').split(',').filter(Boolean);
    return { screen: <Labels purchaseId={route.params.get('compra')} codes={codes} />, section: null, canGoBack: true };
  }
  return { screen: <Home />, section: 'home', canGoBack: false };
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the app.
 *
 * @return app element
 */
export function App() {
  const [storage, setStorage] = useState(null);
  const [access, setAccess] = useState({ user: null, access: 'checking' });
  const [message, setMessage] = useState(null);
  const [scanning, setScanning] = useState(false);
  const messageTimer = useRef(null);
  const route = useRoute();
  const isOwner = access.access === 'owner';
  const data = useLiveData(isOwner ? storage : null, showLoadError);
  const piecesRef = useRef(data.piecesByCode);
  piecesRef.current = data.piecesByCode;

  useEffect(() => {
    let stop = () => {};
    openStorage().then((opened) => {
      setStorage(opened);
      stop = opened.watchAccess(setAccess);
    });
    return () => stop();
  }, []);

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Shows a short message at the bottom of the screen.
   *
   * @param text - message text
   * @param undo - optional function run by the undo button
   */
  function showMessage(text, undo) {
    clearTimeout(messageTimer.current);
    setMessage({ text, undo });
    messageTimer.current = setTimeout(() => setMessage(null), undo ? UNDO_MESSAGE_MS : MESSAGE_MS);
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

  const inventory = useMemo(() => storage && createInventory(storage, showSaveError), [storage]);

  if (!storage || !isOwner) {
    return (
      <AccessScreen
        access={storage ? access.access : 'checking'}
        user={access.user}
        storage={storage}
        onClaimed={() => setAccess({ user: access.user, access: 'owner' })}
      />
    );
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

  const { screen, section, menu, canGoBack } = chooseScreen(route);
  const context = { data, inventory, storage, user: access.user, showMessage, getPiece };

  return (
    <AppContext.Provider value={context}>
      <div class="app">
        <Header canGoBack={canGoBack} testMode={storage.mode === 'local'} />
        <SideMenu current={menu} onCode={openScanned} onScan={() => setScanning(true)} testMode={storage.mode === 'local'} />
        <div class="content">
          {canGoBack && <button class="desktop-back" onClick={goBack}><Icon name="back" />Voltar</button>}
          {screen}
        </div>
        {section && <NavBar current={section} onScan={() => setScanning(true)} />}
        <Toast message={message} onClose={() => setMessage(null)} />
        {scanning && <ScannerOverlay title="Escaneie a etiqueta" onCode={openScanned} onClose={() => setScanning(false)} />}
      </div>
    </AppContext.Provider>
  );
}
