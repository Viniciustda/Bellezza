/**
 * @file inventory.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Stock operations: suppliers, purchases, piece edits, removals and sales.
 *
 * Every operation builds its writes and sends them to the storage without waiting for the cloud,
 * so the app keeps working offline. Errors from the cloud go to the onError callback.
 */

import { formatCode } from './codes.js';
import { PIECE_STATUS, defaultPieceName } from './catalog.js';
import { historyEntry, withHistory } from './piece-history.js';
import { BOX_ITEM_FIELDS } from './resellers.js';
import { formatMoney } from '../services/format.js';

const REMOVAL_TEXT = 'Saiu do estoque: ';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Creates the stock operations over a storage.
 *
 * @param storage - storage object
 * @param onError - called with the error when the cloud refuses a write
 * @return object with the operations
 */
export function createInventory(storage, onError) {
  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Sends writes without blocking the screen.
   *
   * @param writes - list of writes
   */
  function send(writes) {
    storage.commit(writes).catch(onError);
  }

  return {
    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Registers a new supplier.
     *
     * @param name - supplier name
     * @return supplier with id and name
     */
    addSupplier(name) {
      const supplier = { id: storage.newId(), name: name.trim() };
      send([{ type: 'set', collection: 'suppliers', id: supplier.id, data: { name: supplier.name, createdAt: Date.now() } }]);
      return supplier;
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Registers a purchase and creates one piece, with a new code, for each unit bought.
     *
     * @param supplier - supplier with id and name
     * @param items - list of items with type, material, size, cost, price, quantity and photos (prepared
     * photos with thumb and full, the cover first)
     * @return promise with the purchase id and the new codes
     */
    async registerPurchase(supplier, items) {
      const total = items.reduce((sum, item) => sum + item.quantity, 0);
      const numbers = await storage.takeNumbers(total);
      const now = Date.now();
      const purchaseId = storage.newId();
      const codes = [];
      const writes = [];
      let next = 0;
      let totalCost = 0;
      for (const item of items) {
        const photoIds = item.photos.map((photo) => {
          const id = storage.newId();
          writes.push({ type: 'set', collection: 'photos', id, data: { image: photo.full, createdAt: now } });
          return id;
        });
        for (let unit = 0; unit < item.quantity; unit++) {
          const number = numbers[next++];
          const code = formatCode(number);
          codes.push(code);
          totalCost += item.cost;
          writes.push({
            type: 'set', collection: 'pieces', id: code, data: {
              code, number,
              name: defaultPieceName(item.type, item.material),
              type: item.type, material: item.material, size: item.size, audience: 'Feminino',
              cost: item.cost, price: item.price,
              thumb: item.photos.length > 0 ? item.photos[0].thumb : null,
              photoId: photoIds[0] || null, extraPhotoIds: photoIds.slice(1),
              supplierId: supplier.id, supplierName: supplier.name, purchaseId,
              status: PIECE_STATUS.STOCK, removedReason: null, saleId: null, resellerId: null,
              createdAt: now, updatedAt: now,
              history: [historyEntry('Entrou no estoque (compra de ' + supplier.name + ')')]
            }
          });
        }
      }
      writes.push({
        type: 'set', collection: 'purchases', id: purchaseId, data: {
          supplierId: supplier.id, supplierName: supplier.name, codes, totalCost, createdAt: now
        }
      });
      send(writes);
      return { purchaseId, codes };
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Saves the changes made to a piece. A piece in a reseller box also updates the box item.
     *
     * @param piece - piece before the changes
     * @param changes - fields that changed: name, price, cost, type, material, size, audience
     * @param photos - null to keep the photos, or the new list with the cover first and its thumb:
     * object with thumb and entries, each entry with the id of a saved photo or a new photo (full)
     */
    updatePiece(piece, changes, photos) {
      const writes = [];
      const data = { ...changes, updatedAt: Date.now() };
      if (photos) {
        const ids = photos.entries.map((entry) => {
          if (entry.id) return entry.id;
          const id = storage.newId();
          writes.push({ type: 'set', collection: 'photos', id, data: { image: entry.photo.full, createdAt: Date.now() } });
          return id;
        });
        data.photoId = ids[0] || null;
        data.extraPhotoIds = ids.slice(1);
        data.thumb = photos.thumb;
      }
      const text = changes.price !== undefined && changes.price !== piece.price
        ? 'Preço mudou de ' + formatMoney(piece.price) + ' para ' + formatMoney(changes.price)
        : 'Dados da peça editados';
      data.history = withHistory(piece, text);
      writes.push({ type: 'update', collection: 'pieces', id: piece.code, data });
      if (piece.status === PIECE_STATUS.RESELLER) {
        const itemData = {};
        for (const field of BOX_ITEM_FIELDS) if (data[field] !== undefined) itemData[field] = data[field];
        writes.push({ type: 'update', collection: 'boxItems', id: piece.code, data: itemData });
      }
      send(writes);
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Takes pieces out of the stock with a reason. Pieces no longer in the stock are skipped.
     *
     * @param pieces - pieces to take out
     * @param reason - reason chosen by the user
     * @return pieces taken out
     */
    removePieces(pieces, reason) {
      const now = Date.now();
      const removable = pieces.filter((piece) => piece.status === PIECE_STATUS.STOCK);
      send(removable.map((piece) => ({
        type: 'update', collection: 'pieces', id: piece.code, data: {
          status: PIECE_STATUS.REMOVED, removedReason: reason, updatedAt: now,
          history: withHistory(piece, REMOVAL_TEXT + reason)
        }
      })));
      return removable;
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Undoes a removal: the pieces go back to the stock and the removal leaves the history.
     *
     * @param pieces - pieces as they are now, out of the stock
     */
    undoRemoval(pieces) {
      const now = Date.now();
      send(pieces.filter((piece) => piece && piece.status === PIECE_STATUS.REMOVED).map((piece) => {
        const last = piece.history[piece.history.length - 1];
        const history = last && last.text.startsWith(REMOVAL_TEXT) ? piece.history.slice(0, -1) : piece.history;
        return {
          type: 'update', collection: 'pieces', id: piece.code, data: {
            status: PIECE_STATUS.STOCK, removedReason: null, updatedAt: now, history
          }
        };
      }));
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Puts a piece that was taken out or sold back in the stock. A sold piece stops counting
     * in the reports.
     *
     * @param piece - piece out of the stock or sold
     */
    returnToStock(piece) {
      const sold = piece.status === PIECE_STATUS.SOLD;
      const data = {
        status: PIECE_STATUS.STOCK, removedReason: null, resellerId: null, updatedAt: Date.now(),
        history: withHistory(piece, sold ? 'Voltou para o estoque (a venda foi desfeita)' : 'Voltou para o estoque')
      };
      if (sold) Object.assign(data, { saleId: null, soldPrice: null, soldAt: null, soldChannel: null, commission: null });
      send([{ type: 'update', collection: 'pieces', id: piece.code, data }]);
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Registers a direct sale of one or more pieces.
     *
     * @param pieces - pieces sold
     * @param payment - payment method
     * @param customer - customer name, may be empty
     * @return sale id
     */
    registerSale(pieces, payment, customer) {
      const now = Date.now();
      const saleId = storage.newId();
      const items = pieces.map((piece) => ({ code: piece.code, name: piece.name, price: piece.price, cost: piece.cost }));
      const total = items.reduce((sum, item) => sum + item.price, 0);
      const writes = [{
        type: 'set', collection: 'sales', id: saleId, data: {
          items, total, payment, customer: customer.trim(), channel: 'direct', resellerId: null, createdAt: now
        }
      }];
      for (const piece of pieces) {
        writes.push({
          type: 'update', collection: 'pieces', id: piece.code, data: {
            status: PIECE_STATUS.SOLD, saleId, soldPrice: piece.price, soldAt: now, soldChannel: 'direct', commission: 0,
            updatedAt: now, history: withHistory(piece, 'Vendida (venda direta, ' + payment + ')')
          }
        });
      }
      send(writes);
      return saleId;
    }
  };
}
