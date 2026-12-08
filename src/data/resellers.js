/**
 * @file resellers.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Owner operations on resellers: registration, invite link, closing and the pieces of each box.
 *
 * Like the stock operations, every write goes to the storage without waiting for the cloud.
 */

import { COMMISSION_RATE, PIECE_STATUS } from './catalog.js';
import { withHistory } from './piece-history.js';
import { settlementWrites } from './settlement.js';
import { closeCatalog } from './public-catalog.js';
import { firstName } from '../services/format.js';

// Piece fields copied to the box item, which is all the reseller sees of a piece. Never add cost or supplier.
export const BOX_ITEM_FIELDS = ['name', 'type', 'material', 'size', 'price', 'thumb', 'photoId', 'extraPhotoIds'];

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Builds the box item that the reseller sees for a piece. It has no cost or supplier.
 *
 * @param piece - piece going into the box
 * @param resellerId - reseller that receives the piece
 * @param now - current time
 * @return box item data
 */
function boxItemOf(piece, resellerId, now) {
  const item = { resellerId, code: piece.code, addedAt: now, soldAt: null, customer: '', saleId: null };
  for (const field of BOX_ITEM_FIELDS) item[field] = piece[field] === undefined ? null : piece[field];
  if (!item.size) item.size = '';
  return item;
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Creates the reseller operations over a storage.
 *
 * @param storage - storage object
 * @param onError - called with the error when the cloud refuses a write
 * @return object with the operations
 */
export function createResellers(storage, onError) {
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

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Builds the write that creates a new invite for a reseller.
   *
   * @param resellerId - reseller id
   * @param token - invite token
   * @return write
   */
  function inviteWrite(resellerId, token) {
    return { type: 'set', collection: 'invites', id: token, data: { resellerId, usedBy: null, usedAt: null, createdAt: Date.now() } };
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Builds the writes that end the app access of a reseller: her invite and her linked accounts.
   *
   * @param reseller - reseller
   * @param members - all linked accounts
   * @return list of delete writes
   */
  function accessRemovalWrites(reseller, members) {
    const writes = members
      .filter((item) => item.resellerId === reseller.id)
      .map((member) => ({ type: 'delete', collection: 'members', id: member.id }));
    if (reseller.inviteToken) writes.push({ type: 'delete', collection: 'invites', id: reseller.inviteToken });
    return writes;
  }

  return {
    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Registers a reseller with an empty box and an invite link.
     *
     * @param fields - name, city and phone
     * @return id of the new reseller
     */
    addReseller(fields) {
      const id = storage.newId();
      const token = storage.newId();
      const now = Date.now();
      send([
        { type: 'set', collection: 'resellers', id, data: { ...fields, inviteToken: token, createdAt: now, updatedAt: now } },
        { type: 'set', collection: 'boxes', id, data: { paid: 0, paidAt: null, commissionRate: COMMISSION_RATE } },
        inviteWrite(id, token)
      ]);
      return id;
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Saves the changes made to a reseller.
     *
     * @param reseller - reseller before the changes
     * @param fields - name, city and phone
     */
    updateReseller(reseller, fields) {
      send([{ type: 'update', collection: 'resellers', id: reseller.id, data: { ...fields, updatedAt: Date.now() } }]);
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Creates a new invite link. The old link stops working and the accounts linked to the
     * reseller lose access.
     *
     * @param reseller - reseller
     * @param members - all linked accounts
     */
    renewInvite(reseller, members) {
      const token = storage.newId();
      send([
        inviteWrite(reseller.id, token),
        { type: 'update', collection: 'resellers', id: reseller.id, data: { inviteToken: token, updatedAt: Date.now() } },
        ...accessRemovalWrites(reseller, members)
      ]);
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 7, 2026
     *
     * @brief Closes a reseller with an empty box: her access and her catalog end and she leaves the main list.
     * Her sales and settlements stay.
     *
     * @param reseller - reseller
     * @param members - all linked accounts
     */
    closeReseller(reseller, members) {
      const now = Date.now();
      send([
        { type: 'update', collection: 'resellers', id: reseller.id, data: { closedAt: now, inviteToken: null, updatedAt: now } },
        ...accessRemovalWrites(reseller, members)
      ]);
      closeCatalog(storage, reseller.id).catch(onError);
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 7, 2026
     *
     * @brief Brings a closed reseller back, with a new invite link.
     *
     * @param reseller - closed reseller
     */
    reopenReseller(reseller) {
      const token = storage.newId();
      send([
        inviteWrite(reseller.id, token),
        { type: 'update', collection: 'resellers', id: reseller.id, data: { closedAt: null, inviteToken: token, updatedAt: Date.now() } }
      ]);
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Puts pieces of the stock in the box of a reseller. Pieces not in the stock are skipped.
     *
     * @param reseller - reseller
     * @param pieces - pieces to put in the box
     * @return pieces put in the box
     */
    putInBox(reseller, pieces) {
      const now = Date.now();
      const movable = pieces.filter((piece) => piece.status === PIECE_STATUS.STOCK);
      const writes = [];
      for (const piece of movable) {
        writes.push({
          type: 'update', collection: 'pieces', id: piece.code, data: {
            status: PIECE_STATUS.RESELLER, resellerId: reseller.id, updatedAt: now,
            history: withHistory(piece, 'Foi para a caixinha da ' + firstName(reseller.name))
          }
        });
        writes.push({ type: 'set', collection: 'boxItems', id: piece.code, data: boxItemOf(piece, reseller.id, now) });
      }
      send(writes);
      return movable;
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Takes pieces out of a box and back to the stock. Pieces marked as sold stay for the settlement.
     *
     * @param reseller - reseller
     * @param pieces - pieces to take out
     * @param itemsByCode - box items of the reseller by code
     * @return pieces taken out
     */
    takeFromBox(reseller, pieces, itemsByCode) {
      const now = Date.now();
      const movable = pieces.filter((piece) => {
        const item = itemsByCode.get(piece.code);
        return piece.status === PIECE_STATUS.RESELLER && piece.resellerId === reseller.id && item && !item.soldAt;
      });
      const writes = [];
      for (const piece of movable) {
        writes.push({
          type: 'update', collection: 'pieces', id: piece.code, data: {
            status: PIECE_STATUS.STOCK, resellerId: null, updatedAt: now,
            history: withHistory(piece, 'Saiu da caixinha da ' + firstName(reseller.name) + ' e voltou para o estoque')
          }
        });
        writes.push({ type: 'delete', collection: 'boxItems', id: piece.code });
      }
      send(writes);
      return movable;
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Closes a settlement: sold pieces become sales, lost pieces leave the stock and the
     * returned pieces go back to the stock or stay in the box.
     *
     * @param reseller - reseller
     * @param summary - result of computeSettlement, with no pending piece
     * @param piecesByCode - pieces by code
     * @param keepReturned - true to keep the returned pieces in the box
     */
    settle(reseller, summary, piecesByCode, keepReturned) {
      send(settlementWrites(reseller, summary, piecesByCode, keepReturned, storage.newId()));
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 7, 2026
     *
     * @brief Copies the photo ids of each piece to the box items saved without them, so the reseller
     * catalog shows the large photos.
     *
     * @param itemsByReseller - box items by reseller id
     * @param piecesByCode - pieces by code
     */
    fillPhotoIds(itemsByReseller, piecesByCode) {
      const writes = [];
      itemsByReseller.forEach((items) => items.forEach((item) => {
        const piece = piecesByCode.get(item.code);
        if (piece && (item.photoId === undefined || item.extraPhotoIds === undefined)) {
          writes.push({ type: 'update', collection: 'boxItems', id: item.code, data: { photoId: piece.photoId ?? null, extraPhotoIds: piece.extraPhotoIds ?? [] } });
        }
      }));
      if (writes.length > 0) send(writes);
    }
  };
}
