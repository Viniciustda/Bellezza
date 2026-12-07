/**
 * @file header.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Black top bar with the Bellezza logo and, on inner screens, the back button.
 */

import { Icon } from './icon.jsx';
import { goBack } from '../services/router.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the top bar.
 *
 * @param canGoBack - true to show the back button
 * @param testMode - true to show that the data stays only on this device. Inner screens leave the
 * badge out to keep room for the back button
 * @param children - optional elements on the right side, such as the notice bell
 * @return header element
 */
export function Header({ canGoBack, testMode, children }) {
  return (
    <header class="header">
      <div class="header-left">
        {canGoBack && (
          <button class="round-button" onClick={goBack} aria-label="Voltar"><Icon name="back" /></button>
        )}
        <div class="logo">
          <span class="logo-name">Bellezza</span>
          <span class="logo-tagline">Semi joias</span>
        </div>
      </div>
      <div class="header-right">
        {testMode && !canGoBack && <span class="test-badge">Modo de teste</span>}
        {children}
      </div>
    </header>
  );
}
