/**
 * @file piece-row.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Line of a piece in a list, such as the pieces of a sale.
 */

import { sizeText } from '../data/catalog.js';
import { formatMoney } from '../services/format.js';
import { Icon } from './icon.jsx';
import { PieceThumb } from './piece-thumb.jsx';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the line.
 *
 * @param piece - piece to show
 * @param onRemove - called by the remove button, which only shows when this is given
 * @return line element
 */
export function PieceRow({ piece, onRemove }) {
  const size = sizeText(piece);
  return (
    <div class="card row">
      <PieceThumb piece={piece} size={56} />
      <div class="row-main">
        <span class="row-title">{piece.name + (size ? ' · ' + size : '')}</span>
        <span class="code">{piece.code}</span>
      </div>
      <span class="row-value">{formatMoney(piece.price)}</span>
      {onRemove && (
        <button class="round-button light" onClick={onRemove} aria-label={'Tirar ' + piece.code + ' da venda'}>
          <Icon name="close" />
        </button>
      )}
    </div>
  );
}
