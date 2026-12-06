/**
 * @file search.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Finds pieces by code, name, type, material, supplier or size.
 */

import { MATERIALS } from './catalog.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Lowers the case and removes accents, so "anél" matches "anel".
 *
 * @param text - any text
 * @return simplified text
 */
function simplify(text) {
  return String(text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Filters and orders pieces by a search text.
 *
 * A text made of a number, with or without "BZ", searches the codes and shows the exact code first.
 * Other texts search the words in the name, type, material, supplier and size.
 *
 * @param pieces - pieces to search
 * @param text - text typed by the user
 * @return pieces that match the text
 */
export function searchPieces(pieces, text) {
  const term = simplify(text).trim();
  if (!term) return pieces;
  if (/^(bz)?[\s-]*\d+$/.test(term)) {
    const number = String(parseInt(term.replace(/\D/g, ''), 10));
    const matches = pieces.filter((piece) => String(piece.number).includes(number));
    const exact = matches.filter((piece) => String(piece.number) === number);
    return exact.concat(matches.filter((piece) => String(piece.number) !== number));
  }
  const words = term.split(/\s+/);
  return pieces.filter((piece) => {
    const material = MATERIALS[piece.material] ? MATERIALS[piece.material].label : '';
    const haystack = simplify([piece.code, piece.name, piece.type, material, piece.supplierName, piece.size].join(' '));
    return words.every((word) => haystack.includes(word));
  });
}
