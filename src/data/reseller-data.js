/**
 * @file reseller-data.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Hook that keeps the box of the signed in reseller up to date from the storage.
 */

import { useEffect, useState } from 'preact/hooks';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Watches the box document and the box items of one reseller.
 *
 * @param storage - storage object
 * @param resellerId - id of the reseller
 * @param onError - called when the storage stops sending updates
 * @return object with box, items (newest first) and loaded
 */
export function useResellerData(storage, resellerId, onError) {
  const [box, setBox] = useState(null);
  const [items, setItems] = useState(null);

  useEffect(() => {
    if (!storage || !resellerId) return undefined;
    const stops = [
      storage.subscribeOne('boxes', resellerId, setBox, onError),
      storage.subscribe('boxItems', (list) => setItems(list.sort((a, b) => b.addedAt - a.addedAt)),
        { field: 'resellerId', op: '==', value: resellerId }, onError)
    ];
    return () => stops.forEach((stop) => stop());
  }, [storage, resellerId]);

  return { box, items: items || [], loaded: items !== null };
}
