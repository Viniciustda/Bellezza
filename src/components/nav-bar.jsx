/**
 * @file nav-bar.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Bottom bar with the main screens and the scan button in the middle.
 */

import { Icon } from './icon.jsx';
import { navigate } from '../services/router.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the bottom bar.
 *
 * @param current - name of the open section: home or pieces
 * @param onScan - called when the scan button is pressed
 * @return navigation element
 */
export function NavBar({ current, onScan }) {
  return (
    <nav class="nav" aria-label="Menu principal">
      <button class={current === 'home' ? 'nav-item active' : 'nav-item'} onClick={() => navigate('/')}>
        <Icon name="home" />Início
      </button>
      <button class="nav-scan" onClick={onScan} aria-label="Escanear etiqueta">
        <Icon name="scan" size={28} />
      </button>
      <button class={current === 'pieces' ? 'nav-item active' : 'nav-item'} onClick={() => navigate('/pecas')}>
        <Icon name="grid" />Peças
      </button>
    </nav>
  );
}
