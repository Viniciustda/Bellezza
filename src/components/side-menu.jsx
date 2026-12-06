/**
 * @file side-menu.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Black side menu shown on large screens, with the logo, the main screens and the code field.
 */

import { CodeEntry } from './code-entry.jsx';
import { Icon } from './icon.jsx';
import { navigate } from '../services/router.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the side menu.
 *
 * @param current - name of the open section: home, pieces or null
 * @param onCode - called with a typed code. It returns the text shown when the piece does not exist
 * @param onScan - called when the camera button is pressed
 * @param testMode - true to show that the data stays only on this device
 * @return menu element
 */
export function SideMenu({ current, onCode, onScan, testMode }) {
  return (
    <aside class="side-menu">
      <div class="logo">
        <span class="logo-name">Bellezza</span>
        <span class="logo-tagline">Semi joias</span>
      </div>
      {testMode && <span class="test-badge">Modo de teste</span>}
      <nav class="side-menu-items" aria-label="Menu principal">
        <button class={current === 'home' ? 'side-menu-item active' : 'side-menu-item'} onClick={() => navigate('/')}>
          <Icon name="home" />Início
        </button>
        <button class={current === 'pieces' ? 'side-menu-item active' : 'side-menu-item'} onClick={() => navigate('/pecas')}>
          <Icon name="grid" />Peças
        </button>
      </nav>
      <div class="side-menu-code">
        <span class="side-menu-label">Abrir peça pelo código</span>
        <CodeEntry onCode={onCode} placeholder="Ex.: 104" dark />
        <button class="side-menu-scan" onClick={onScan}>
          <Icon name="scan" />Usar a câmera
        </button>
      </div>
    </aside>
  );
}
