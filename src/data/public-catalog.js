/**
 * @file public-catalog.js
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Public catalog that the owner or a reseller shares with customers through a link.
 *
 * A catalog lives in catalogs/{token} with the seller WhatsApp, and its pieces in
 * catalogs/{token}/items/{code} with only the public fields. catalogKeys/{key} keeps the token of
 * each seller, where the key is "owner" or the reseller id. The app of each seller keeps the
 * published pieces equal to the pieces she has available.
 */

import { useEffect, useRef, useState } from 'preact/hooks';

// Key of the owner catalog in catalogKeys. Reseller catalogs use the reseller id.
export const OWNER_CATALOG_KEY = 'owner';

// Piece fields a customer sees. Never add cost, supplier, reseller or sale data.
export const CATALOG_ITEM_FIELDS = ['code', 'name', 'type', 'material', 'size', 'price', 'thumb', 'photoId', 'extraPhotoIds'];

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Gives the collection path of the pieces of a catalog.
 *
 * @param token - catalog token
 * @return collection path
 */
export function catalogItemsPath(token) {
  return 'catalogs/' + token + '/items';
}

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Builds the public data of a piece or box item. Missing fields become null, as in firestore.rules.
 *
 * @param source - piece or box item
 * @return catalog item data
 */
export function catalogItemOf(source) {
  const item = {};
  for (const field of CATALOG_ITEM_FIELDS) item[field] = source[field] ?? null;
  return item;
}

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Checks whether two catalog items have the same public data.
 *
 * @param first - catalog item
 * @param second - catalog item
 * @return true when every public field is equal
 */
function sameItem(first, second) {
  return CATALOG_ITEM_FIELDS.every((field) => JSON.stringify(first[field] ?? null) === JSON.stringify(second[field] ?? null));
}

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Gives the address of the app with a path, on the address where the app is open.
 *
 * @param path - path after the hash, such as "/catalogo/abc"
 * @return link
 */
function appLink(path) {
  return window.location.origin + window.location.pathname + '#' + path;
}

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Builds the link a customer opens to see a catalog.
 *
 * @param token - catalog token
 * @return link
 */
export function catalogLink(token) {
  return appLink('/catalogo/' + token);
}

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Builds the link that opens the sale screen of the seller with the chosen pieces.
 *
 * @param codes - codes of the pieces
 * @return link
 */
export function saleLink(codes) {
  return appLink('/vender?pecas=' + codes.join(','));
}

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Reads the piece codes of a sale link.
 *
 * @param route - current route
 * @return list of codes, empty when the route is not a sale link
 */
export function codesOfSaleRoute(route) {
  if (route.parts[0] !== 'vender') return [];
  return (route.params.get('pecas') || '').split(',').filter(Boolean);
}

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Closes the catalog of a seller: the link stops showing pieces and a new share makes a new link.
 *
 * @param storage - storage object
 * @param key - "owner" or the reseller id
 * @return promise that resolves when the cloud confirms
 */
export async function closeCatalog(storage, key) {
  const saved = await storage.getOne('catalogKeys', key);
  if (!saved) return;
  await storage.commit([
    { type: 'update', collection: 'catalogs', id: saved.token, data: { closed: true, phone: '', updatedAt: Date.now() } },
    { type: 'delete', collection: 'catalogKeys', id: key }
  ]);
}

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Lists the writes that make the published pieces of a catalog equal to the available ones.
 *
 * @param token - catalog token
 * @param available - pieces or box items the customers may see
 * @param published - catalog items saved now
 * @return list of writes
 */
function catalogWrites(token, available, published) {
  const path = catalogItemsPath(token);
  const publishedByCode = new Map(published.map((item) => [item.id, item]));
  const writes = [];
  for (const source of available) {
    const item = catalogItemOf(source);
    const current = publishedByCode.get(item.code);
    publishedByCode.delete(item.code);
    if (!current || !sameItem(current, item)) writes.push({ type: 'set', collection: path, id: item.code, data: item });
  }
  publishedByCode.forEach((item) => writes.push({ type: 'delete', collection: path, id: item.id }));
  return writes;
}

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Sends catalog writes. A write the cloud refused is not sent again while the app stays open.
 *
 * @param storage - storage object
 * @param writes - list of writes
 * @param together - true to send all in batches (owner), false to send one by one (reseller)
 * @param refused - set with the writes refused before
 * @param onError - called when the cloud refuses a write
 */
function sendCatalogWrites(storage, writes, together, refused, onError) {
  const pending = writes.filter((write) => !refused.has(write.collection + write.id + JSON.stringify(write.data || null)));
  const groups = together ? [pending] : pending.map((write) => [write]);
  for (const group of groups) {
    if (group.length === 0) continue;
    storage.commit(group).catch(() => {
      group.forEach((write) => refused.add(write.collection + write.id + JSON.stringify(write.data || null)));
      onError();
    });
  }
}

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Hook that keeps the catalog of a seller equal to her available pieces.
 *
 * Nothing is published until the seller shares the catalog for the first time. A reseller sends each
 * piece in its own write, because the rules check every piece against her box.
 *
 * @param storage - storage object
 * @param key - "owner" or the reseller id
 * @param available - pieces or box items the customers may see
 * @param ready - true when the available list is loaded
 * @param onError - called when the cloud refuses a write
 * @return object with token, catalog (or null), loaded and publish(seller, phone)
 */
export function useCatalogSync(storage, key, available, ready, onError) {
  const [saved, setSaved] = useState(undefined);
  const [catalog, setCatalog] = useState(null);
  const [published, setPublished] = useState(null);
  const refused = useRef(new Set());
  const token = saved ? saved.token : null;

  useEffect(() => storage.subscribeOne('catalogKeys', key, setSaved, onError), [storage, key]);

  useEffect(() => {
    setCatalog(null);
    setPublished(null);
    if (!token) return undefined;
    const stops = [
      storage.subscribeOne('catalogs', token, setCatalog, onError),
      storage.subscribe(catalogItemsPath(token), setPublished, null, onError)
    ];
    return () => stops.forEach((stop) => stop());
  }, [storage, token]);

  useEffect(() => {
    if (!token || !ready || !published || !catalog || catalog.closed) return;
    sendCatalogWrites(storage, catalogWrites(token, available, published), key === OWNER_CATALOG_KEY, refused.current, onError);
  }, [token, ready, available, published, catalog]);

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Opens the catalog, or updates its seller data, and gives its link.
   *
   * @param seller - first name shown to the customers, empty for the owner
   * @param phone - WhatsApp that receives the lists
   * @return catalog link
   */
  function publish(seller, phone) {
    const catalogToken = token || storage.newId();
    const writes = [];
    if (!token) writes.push({ type: 'set', collection: 'catalogKeys', id: key, data: { token: catalogToken } });
    writes.push({
      type: 'set', collection: 'catalogs', id: catalogToken,
      data: { seller, phone, resellerId: key === OWNER_CATALOG_KEY ? null : key, closed: false, updatedAt: Date.now() }
    });
    storage.commit(writes).catch(onError);
    return catalogLink(catalogToken);
  }

  return { token, catalog, loaded: saved !== undefined, publish };
}

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Hook of the owner app that also keeps the reseller catalogs equal to their boxes, so a
 * settlement or a price change reaches the customers before the reseller opens her app.
 *
 * @param storage - storage object
 * @param itemsByReseller - box items by reseller id
 * @param ready - true when the box items are loaded
 * @param onError - called when the cloud refuses a write
 */
export function useResellerCatalogsSync(storage, itemsByReseller, ready, onError) {
  const [keys, setKeys] = useState([]);
  const [publishedByToken, setPublishedByToken] = useState(() => new Map());
  const refused = useRef(new Set());
  const resellerKeys = keys.filter((saved) => saved.id !== OWNER_CATALOG_KEY);
  const tokens = resellerKeys.map((saved) => saved.token).sort().join(',');

  useEffect(() => storage.subscribe('catalogKeys', setKeys, null, onError), [storage]);

  useEffect(() => {
    setPublishedByToken(new Map());
    const stops = tokens.split(',').filter(Boolean).map((token) => storage.subscribe(catalogItemsPath(token), (list) => {
      setPublishedByToken((current) => new Map(current).set(token, list));
    }, null, onError));
    return () => stops.forEach((stop) => stop());
  }, [storage, tokens]);

  useEffect(() => {
    if (!ready) return;
    const writes = [];
    for (const saved of resellerKeys) {
      const published = publishedByToken.get(saved.token);
      if (!published) continue;
      const available = (itemsByReseller.get(saved.id) || []).filter((item) => !item.soldAt);
      writes.push(...catalogWrites(saved.token, available, published));
    }
    sendCatalogWrites(storage, writes, true, refused.current, onError);
  }, [ready, itemsByReseller, publishedByToken, keys]);
}
