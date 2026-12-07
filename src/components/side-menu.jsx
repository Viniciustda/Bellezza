/**
 * @file side-menu.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Black side menu shown on large screens, with the logo, the main screens, the code field and
 * the profile.
 */

import { CodeEntry } from './code-entry.jsx';
import { Icon } from './icon.jsx';
import { ProfileButton } from './profile-button.jsx';
import { navigate } from '../services/router.js';

// Screens of the menu: section name, path, icon and label.
const ITEMS = [
  ['home', '/', 'home', 'Início'],
  ['pieces', '/pecas', 'grid', 'Peças'],
  ['resellers', '/revendedoras', 'people', 'Revendedoras'],
  ['reports', '/relatorios', 'chart', 'Relatórios']
];

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the side menu.
 *
 * @param current - name of the open section: home, pieces, resellers, reports, profile or null
 * @param onCode - called with a typed code. It returns the text shown when the piece does not exist
 * @param onScan - called when the camera button is pressed
 * @param testMode - true to show that the data stays only on this device
 * @param bell - notice bell element shown next to the logo
 * @return menu element
 */
export function SideMenu({ current, onCode, onScan, testMode, bell }) {
  return (
    <aside class="side-menu">
      <div class="side-menu-top">
        <div class="logo">
          <span class="logo-name">Bellezza</span>
          <span class="logo-tagline">Semi joias</span>
        </div>
        {bell}
      </div>
      {testMode && <span class="test-badge">Modo de teste</span>}
      <nav class="side-menu-items" aria-label="Menu principal">
        {ITEMS.map(([name, path, icon, label]) => (
          <button key={name} class={current === name ? 'side-menu-item active' : 'side-menu-item'} onClick={() => navigate(path)}>
            <Icon name={icon} />{label}
          </button>
        ))}
      </nav>
      <div class="side-menu-code">
        <span class="side-menu-label">Abrir peça pelo código</span>
        <CodeEntry onCode={onCode} placeholder="Ex.: 104" dark />
        <button class="side-menu-scan" onClick={onScan}>
          <Icon name="scan" />Usar a câmera
        </button>
      </div>
      <ProfileButton side active={current === 'profile'} />
    </aside>
  );
}
