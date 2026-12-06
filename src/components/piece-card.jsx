/**
 * @file piece-card.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Card of a piece in the pieces grid: photo, code, name, price and where it is.
 */

import { STATUS_LABELS, sizeText } from '../data/catalog.js';
import { formatMoney } from '../services/format.js';
import { Icon } from './icon.jsx';
import { PieceThumb } from './piece-thumb.jsx';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the card.
 *
 * @param piece - piece to show
 * @param onClick - called when the card is pressed
 * @param selecting - true while the user picks pieces
 * @param selected - true when this piece is picked
 * @param disabled - true when this piece cannot be picked
 * @return card element
 */
export function PieceCard({ piece, onClick, selecting, selected, disabled }) {
  const size = sizeText(piece);
  let className = 'card piece-card';
  if (selected) className += ' selected';
  if (selecting && disabled) className += ' faded';
  return (
    <button class={className} onClick={onClick} aria-pressed={selecting ? selected : undefined} disabled={selecting && disabled}>
      <PieceThumb piece={piece} size="wide" height={104}>
        {selecting && !disabled && (
          <span class={selected ? 'check on' : 'check'}>{selected && <Icon name="check" size={16} />}</span>
        )}
      </PieceThumb>
      <span class="code">{piece.code}</span>
      <span class="piece-name">{piece.name + (size ? ' · ' + size : '')}</span>
      <span class="piece-price">{formatMoney(piece.price)}</span>
      <span class={'status ' + piece.status}>{STATUS_LABELS[piece.status]}</span>
    </button>
  );
}
