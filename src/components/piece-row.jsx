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
 * @param onRemove - called by the round remove button, which only shows when this is given
 * @param removeLabel - spoken text of the remove button, "Tirar da venda" by default
 * @param detail - optional text shown after the code
 * @param onOpen - optional function that opens the piece when the line is pressed
 * @param children - optional elements at the end of the line
 * @return line element
 */
export function PieceRow({ piece, onRemove, removeLabel, detail, onOpen, children }) {
  const size = sizeText(piece);
  return (
    <div class="card row">
      <PieceThumb piece={piece} size={56} />
      <div class={onOpen ? 'row-main clickable' : 'row-main'} onClick={onOpen}>
        <span class="row-title">{piece.name + (size ? ' · ' + size : '')}</span>
        <span class="row-line"><span class="code">{piece.code}</span>{detail && <span class="row-detail">{detail}</span>}</span>
      </div>
      <span class="row-value">{formatMoney(piece.price)}</span>
      {onRemove && (
        <button class="round-button light" onClick={onRemove} aria-label={(removeLabel || 'Tirar da venda') + ': ' + piece.code}>
          <Icon name="close" />
        </button>
      )}
      {children}
    </div>
  );
}
