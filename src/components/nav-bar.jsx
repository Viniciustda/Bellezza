/**
 * @file nav-bar.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Bottom bar of the owner with the main screens and the scan button in the middle.
 */

import { Icon } from './icon.jsx';
import { navigate } from '../services/router.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws one button of the bar.
 *
 * @param name - section of the button
 * @param current - open section
 * @param path - screen path
 * @param icon - icon name
 * @param label - text under the icon
 * @return button element
 */
function NavItem({ name, current, path, icon, label }) {
  return (
    <button class={current === name ? 'nav-item active' : 'nav-item'} onClick={() => navigate(path)}>
      <Icon name={icon} />{label}
    </button>
  );
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the bottom bar.
 *
 * @param current - name of the open section: home, pieces, resellers or reports
 * @param onScan - called when the scan button is pressed
 * @return navigation element
 */
export function NavBar({ current, onScan }) {
  return (
    <nav class="nav" aria-label="Menu principal">
      <NavItem name="home" current={current} path="/" icon="home" label="Início" />
      <NavItem name="pieces" current={current} path="/pecas" icon="grid" label="Peças" />
      <button class="nav-scan" onClick={onScan} aria-label="Escanear etiqueta">
        <Icon name="scan" size={28} />
      </button>
      <NavItem name="resellers" current={current} path="/revendedoras" icon="people" label="Revendedoras" />
      <NavItem name="reports" current={current} path="/relatorios" icon="chart" label="Relatórios" />
    </nav>
  );
}
