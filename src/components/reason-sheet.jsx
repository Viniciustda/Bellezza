/**
 * @file reason-sheet.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Panel that asks why pieces are leaving the stock.
 */

import { REMOVAL_REASONS } from '../data/catalog.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the list of reasons.
 *
 * @param count - number of pieces leaving the stock
 * @param onPick - called with the chosen reason
 * @param onCancel - called when the user gives up
 * @return panel element
 */
export function ReasonSheet({ count, onPick, onCancel }) {
  const title = count === 1 ? 'Tirar 1 peça do estoque' : 'Tirar ' + count + ' peças do estoque';
  return (
    <div class="overlay" onClick={(event) => event.target === event.currentTarget && onCancel()}>
      <div class="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <div class="sheet-handle" />
        <h2>{title}</h2>
        <p class="muted">Por que está saindo? Fica anotado no histórico.</p>
        {REMOVAL_REASONS.map((reason) => (
          <button key={reason} class="sheet-option" onClick={() => onPick(reason)}>{reason}</button>
        ))}
        <button class="link-button" onClick={onCancel}>Cancelar</button>
      </div>
    </div>
  );
}
