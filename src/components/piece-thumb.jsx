/**
 * @file piece-thumb.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Square with the piece photo, or with the icon of its type when there is no photo.
 */

import { MATERIALS } from '../data/catalog.js';
import { TYPE_ICON_PATHS } from './icon.jsx';

// Convention: the type icon fills a bit less than half of the square, with a thin line.
const ICON_SCALE = 0.45;
const ICON_STROKE = 1.3;

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the photo or icon of a piece.
 *
 * @param piece - piece with type, material and thumb
 * @param image - larger image to show in place of the thumb, optional
 * @param size - side in pixels, or "wide" to fill the width
 * @param height - height in pixels when size is "wide"
 * @param children - elements drawn over the photo, such as a check mark
 * @return thumb element
 */
export function PieceThumb({ piece, image, size, height, children }) {
  const material = MATERIALS[piece.material] || MATERIALS.ouro;
  const wide = size === 'wide';
  const side = wide ? height : size;
  const style = {
    width: wide ? '100%' : side + 'px',
    height: side + 'px',
    background: material.background
  };
  const source = image || piece.thumb;
  const iconSide = Math.round(side * ICON_SCALE);
  return (
    <div class="thumb" style={style}>
      {source ? (
        <img src={source} alt="" />
      ) : (
        <svg viewBox="0 0 24 24" style={{ width: iconSide + 'px', height: iconSide + 'px', fill: 'none', stroke: material.dot, strokeWidth: ICON_STROKE, strokeLinecap: 'round', strokeLinejoin: 'round' }} aria-hidden="true">
          <path d={TYPE_ICON_PATHS[piece.type]} />
        </svg>
      )}
      {children}
    </div>
  );
}
