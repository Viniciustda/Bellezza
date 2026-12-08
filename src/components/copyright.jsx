/**
 * @file copyright.jsx
 * @author Vinicius Trindade
 * @date Dec 8, 2026
 *
 * @brief Copyright notice with the author name linked to his personal site.
 */

import { LEGAL } from '../config/legal-config.js';

/**
 * @author Vinicius Trindade
 * @date Dec 8, 2026
 *
 * @brief Draws the copyright notice.
 *
 * @param className - class of the text, optional
 * @return notice element
 */
export function Copyright({ className }) {
  return (
    <span class={className ? className + ' copyright' : 'copyright'}>
      {'© ' + LEGAL.copyrightYear + ' '}
      <a class="author-link" href={LEGAL.authorSite} target="_blank" rel="noopener noreferrer">{LEGAL.author}</a>
      {'. Todos os direitos reservados.'}
    </span>
  );
}
