/**
 * @file piece-label.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Sticker for the back of the piece card: logo, QR code, price, code and size.
 */

import { sizeText } from '../data/catalog.js';
import { formatMoney } from '../services/format.js';
import { QrImage } from './qr-image.jsx';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws one sticker.
 *
 * @param piece - piece of the sticker
 * @return sticker element
 */
export function PieceLabel({ piece }) {
  return (
    <div class="label-sticker">
      <QrImage text={piece.code} className="label-qr" />
      <div class="label-info">
        <span class="label-logo">Bellezza</span>
        <span class="label-price">{formatMoney(piece.price)}</span>
        <span class="label-code">{piece.code}</span>
        <span class="label-size">{sizeText(piece)}</span>
      </div>
    </div>
  );
}
