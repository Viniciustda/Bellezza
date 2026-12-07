/**
 * @file legal-links.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Footer of the access screens, with the links to the privacy policy and the terms of use and
 * the copyright notice.
 */

import { COPYRIGHT_NOTICE } from '../data/legal-texts.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the footer.
 *
 * @param dark - true for the black access screens
 * @return footer element
 */
export function LegalLinks({ dark }) {
  return (
    <footer class={dark ? 'legal-links dark' : 'legal-links'}>
      <a href="#/privacidade">Privacidade</a>
      <span aria-hidden="true">·</span>
      <a href="#/termos">Termos de uso</a>
      <span class="copyright">{COPYRIGHT_NOTICE}</span>
    </footer>
  );
}
