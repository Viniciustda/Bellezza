/**
 * @file live-data.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Hook that keeps the owner data up to date from the storage: pieces, suppliers, today's sales
 * and the resellers with their boxes.
 */

import { useEffect, useMemo, useState } from 'preact/hooks';
import { startOfToday } from '../services/format.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Groups the box items by reseller.
 *
 * @param items - box items
 * @return map from reseller id to its items, newest first
 */
function groupByReseller(items) {
  const groups = new Map();
  for (const item of items) {
    if (!groups.has(item.resellerId)) groups.set(item.resellerId, []);
    groups.get(item.resellerId).push(item);
  }
  groups.forEach((list) => list.sort((a, b) => b.addedAt - a.addedAt));
  return groups;
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Compares two documents by name, in Brazilian alphabetical order.
 *
 * @param a - first document
 * @param b - second document
 * @return negative, zero or positive number, as sort expects
 */
function byName(a, b) {
  return a.name.localeCompare(b.name, 'pt-BR');
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Watches the collections used by the owner screens.
 *
 * @param storage - storage object, or null while the user is not the owner
 * @param onError - called when the storage stops sending updates
 * @return object with pieces (newest first), piecesByCode, suppliers, todaySales, resellers, resellersById,
 * boxesById, itemsByReseller, members and loaded
 */
export function useLiveData(storage, onError) {
  const [pieces, setPieces] = useState(null);
  const [suppliers, setSuppliers] = useState([]);
  const [todaySales, setTodaySales] = useState([]);
  const [resellers, setResellers] = useState([]);
  const [boxes, setBoxes] = useState([]);
  const [boxItems, setBoxItems] = useState([]);
  const [members, setMembers] = useState([]);

  useEffect(() => {
    if (!storage) return undefined;
    const stops = [
      storage.subscribe('pieces', (list) => setPieces(list.sort((a, b) => b.number - a.number)), null, onError),
      storage.subscribe('suppliers', (list) => setSuppliers(list.sort(byName)), null, onError),
      storage.subscribe('sales', (list) => setTodaySales(list.sort((a, b) => b.createdAt - a.createdAt)),
        { field: 'createdAt', op: '>=', value: startOfToday() }, onError),
      storage.subscribe('resellers', (list) => setResellers(list.sort(byName)), null, onError),
      storage.subscribe('boxes', setBoxes, null, onError),
      storage.subscribe('boxItems', setBoxItems, null, onError),
      storage.subscribe('members', setMembers, null, onError)
    ];
    return () => stops.forEach((stop) => stop());
  }, [storage]);

  const piecesByCode = useMemo(() => new Map((pieces || []).map((piece) => [piece.code, piece])), [pieces]);
  const resellersById = useMemo(() => new Map(resellers.map((reseller) => [reseller.id, reseller])), [resellers]);
  const boxesById = useMemo(() => new Map(boxes.map((box) => [box.id, box])), [boxes]);
  const itemsByReseller = useMemo(() => groupByReseller(boxItems), [boxItems]);

  return {
    pieces: pieces || [], piecesByCode, suppliers, todaySales,
    resellers, resellersById, boxesById, itemsByReseller, members,
    loaded: pieces !== null
  };
}
