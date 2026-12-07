/**
 * @file piece-order.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Orders of the pieces list: by purchase date, or grouped by type and material in alphabetical order.
 */

import { MATERIALS, PIECE_TYPES } from './catalog.js';

export const PIECE_ORDER = {
  NEWEST: 'newest',
  OLDEST: 'oldest',
  TYPE: 'type'
};

const MATERIAL_KEYS = Object.keys(MATERIALS);

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Gives the position of a value in a list, with unknown values at the end.
 *
 * @param list - ordered list
 * @param value - value to find
 * @return position in the list
 */
function rank(list, value) {
  const position = list.indexOf(value);
  return position < 0 ? list.length : position;
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Compares two pieces by type, then material, then name, then code.
 *
 * @param a - first piece
 * @param b - second piece
 * @return negative, zero or positive number, as sort expects
 */
function byTypeMaterialName(a, b) {
  return rank(PIECE_TYPES, a.type) - rank(PIECE_TYPES, b.type)
    || rank(MATERIAL_KEYS, a.material) - rank(MATERIAL_KEYS, b.material)
    || a.name.localeCompare(b.name, 'pt-BR')
    || a.number - b.number;
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Sorts pieces in the chosen order. Pieces of the same purchase keep their code order.
 *
 * @param pieces - pieces to sort
 * @param order - value from PIECE_ORDER
 * @return new sorted list
 */
export function sortPieces(pieces, order) {
  const list = pieces.slice();
  if (order === PIECE_ORDER.TYPE) return list.sort(byTypeMaterialName);
  if (order === PIECE_ORDER.OLDEST) return list.sort((a, b) => a.createdAt - b.createdAt || a.number - b.number);
  return list.sort((a, b) => b.createdAt - a.createdAt || b.number - a.number);
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Splits pieces already sorted by type into groups of type and, inside each type, of material.
 *
 * @param pieces - pieces sorted with PIECE_ORDER.TYPE
 * @return list of groups with type, count and materials (each with material and pieces)
 */
export function groupByTypeAndMaterial(pieces) {
  const groups = [];
  for (const piece of pieces) {
    let group = groups[groups.length - 1];
    if (!group || group.type !== piece.type) {
      group = { type: piece.type, count: 0, materials: [] };
      groups.push(group);
    }
    let shelf = group.materials[group.materials.length - 1];
    if (!shelf || shelf.material !== piece.material) {
      shelf = { material: piece.material, pieces: [] };
      group.materials.push(shelf);
    }
    shelf.pieces.push(piece);
    group.count += 1;
  }
  return groups;
}
