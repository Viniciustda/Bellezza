/**
 * @file reason-sheet.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Panel that asks why pieces are leaving the stock and then asks to confirm.
 */

import { useState } from 'preact/hooks';
import { REMOVAL_REASONS } from '../data/catalog.js';
import { piecesText } from '../services/format.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the list of reasons and, after a choice, the confirmation.
 *
 * @param count - number of pieces leaving the stock
 * @param onPick - called with the chosen reason after the confirmation
 * @param onCancel - called when the user gives up
 * @return panel element
 */
export function ReasonSheet({ count, onPick, onCancel }) {
  const [reason, setReason] = useState(null);
  const title = 'Tirar ' + piecesText(count) + ' do estoque';

  return (
    <div class="overlay" onClick={(event) => event.target === event.currentTarget && onCancel()}>
      <div class="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <div class="sheet-handle" />
        <h2>{title}</h2>
        {reason ? (
          <>
            <p class="confirm-text">
              {(count === 1 ? 'A peça sai' : 'As ' + count + ' peças saem') + ' do estoque com o motivo "' + reason + '". Tem certeza?'}
            </p>
            <button class="button danger" onClick={() => onPick(reason)}>Sim, tirar do estoque</button>
            <button class="button quiet" onClick={() => setReason(null)}>Escolher outro motivo</button>
          </>
        ) : (
          <>
            <p class="muted">Por que está saindo? Fica anotado no histórico.</p>
            {REMOVAL_REASONS.map((option) => (
              <button key={option} class="sheet-option" onClick={() => setReason(option)}>{option}</button>
            ))}
          </>
        )}
        <button class="link-button" onClick={onCancel}>Cancelar</button>
      </div>
    </div>
  );
}
