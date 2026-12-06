/**
 * @file qr.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the QR code of a piece code as an SVG path.
 */

import QRCode from 'qrcode';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Builds the QR code of a text.
 *
 * @param text - text stored in the QR code
 * @return object with size (modules per side) and path (SVG path of the dark modules)
 */
export function qrPath(text) {
  // Level M recovers about 15% of a damaged label and keeps the code at the smallest size.
  const { modules } = QRCode.create(text, { errorCorrectionLevel: 'M' });
  const parts = [];
  for (let row = 0; row < modules.size; row++) {
    for (let column = 0; column < modules.size; column++) {
      if (modules.get(row, column)) parts.push('M' + column + ' ' + row + 'h1v1h-1z');
    }
  }
  return { size: modules.size, path: parts.join('') };
}
