/**
 * @file qr-image.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief QR code of a piece code, drawn as SVG so it prints sharp.
 */

import { useMemo } from 'preact/hooks';
import { qrPath } from '../services/qr.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the QR code.
 *
 * @param text - text stored in the QR code
 * @param className - CSS class that sets the size
 * @return SVG element
 */
export function QrImage({ text, className }) {
  const qr = useMemo(() => qrPath(text), [text]);
  return (
    // Convention: one module of white margin plus the sticker padding. Labels printed this way were read back in tests.
    <svg class={className} viewBox={'-1 -1 ' + (qr.size + 2) + ' ' + (qr.size + 2)} role="img" aria-label={'QR ' + text} shape-rendering="crispEdges">
      <path d={qr.path} fill="#000000" />
    </svg>
  );
}
