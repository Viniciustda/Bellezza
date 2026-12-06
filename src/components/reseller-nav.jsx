/**
 * @file reseller-nav.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Bottom bar of the reseller app with its two tabs.
 */

import { Icon } from './icon.jsx';
import { navigate } from '../services/router.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the bottom bar.
 *
 * @param current - open tab: box or balance
 * @return navigation element
 */
export function ResellerNav({ current }) {
  return (
    <nav class="nav two" aria-label="Menu principal">
      <button class={current === 'box' ? 'nav-item active' : 'nav-item'} onClick={() => navigate('/')}>
        <Icon name="box" />Minha caixinha
      </button>
      <button class={current === 'balance' ? 'nav-item active' : 'nav-item'} onClick={() => navigate('/saldo')}>
        <Icon name="wallet" />Meu saldo
      </button>
    </nav>
  );
}
