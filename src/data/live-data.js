/**
 * @file live-data.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Hook that keeps the pieces, suppliers and today's sales up to date from the storage.
 */

import { useEffect, useMemo, useState } from 'preact/hooks';
import { startOfToday } from '../services/format.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Watches the collections used by the screens.
 *
 * @param storage - storage object, or null while the user has no access
 * @param onError - called when the storage stops sending updates
 * @return object with pieces (newest first), piecesByCode, suppliers, todaySales and loaded
 */
export function useLiveData(storage, onError) {
  const [pieces, setPieces] = useState(null);
  const [suppliers, setSuppliers] = useState([]);
  const [todaySales, setTodaySales] = useState([]);

  useEffect(() => {
    if (!storage) return undefined;
    const stops = [
      storage.subscribe('pieces', (list) => setPieces(list.sort((a, b) => b.number - a.number)), null, onError),
      storage.subscribe('suppliers', (list) => setSuppliers(list.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))), null, onError),
      storage.subscribe('sales', (list) => setTodaySales(list.sort((a, b) => b.createdAt - a.createdAt)),
        { field: 'createdAt', minimum: startOfToday() }, onError)
    ];
    return () => stops.forEach((stop) => stop());
  }, [storage]);

  const piecesByCode = useMemo(() => new Map((pieces || []).map((piece) => [piece.code, piece])), [pieces]);

  return { pieces: pieces || [], piecesByCode, suppliers, todaySales, loaded: pieces !== null };
}
