/**
 * @file settlement.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Settlement with a reseller: the owner checks every piece of the box and receives the money.
 *
 * Each piece ends in one state:
 * - marked: the reseller marked it as sold and it did not come back;
 * - pending: it did not come back and she did not mark it, so the owner must decide;
 * - sold, returned or lost: decided by the owner during the settlement.
 */

import { LOST_REASON, PIECE_STATUS } from './catalog.js';
import { commissionOf, roundMoney } from './box-math.js';
import { withHistory } from './piece-history.js';
import { firstName } from '../services/format.js';

export const OUTCOME = {
  MARKED: 'marked',
  PENDING: 'pending',
  SOLD: 'sold',
  RETURNED: 'returned',
  LOST: 'lost'
};

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Gives the state of one piece in the settlement.
 *
 * @param item - box item
 * @param decisions - object from code to the state chosen by the owner
 * @return state from OUTCOME
 */
export function outcomeOf(item, decisions) {
  return decisions[item.code] || (item.soldAt ? OUTCOME.MARKED : OUTCOME.PENDING);
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Sums up the settlement.
 *
 * @param items - box items of the reseller
 * @param decisions - object from code to the state chosen by the owner
 * @param box - box document with paid and commissionRate
 * @return object with groups (one list per state), soldItems, soldTotal, commission, paid and toReceive
 */
export function computeSettlement(items, decisions, box) {
  const groups = { marked: [], pending: [], sold: [], returned: [], lost: [] };
  for (const item of items) groups[outcomeOf(item, decisions)].push(item);
  const soldItems = [...groups.marked, ...groups.sold];
  const soldTotal = roundMoney(soldItems.reduce((sum, item) => sum + item.price, 0));
  const commission = commissionOf(soldTotal, box ? box.commissionRate : undefined);
  const paid = box && box.paid ? box.paid : 0;
  return { groups, soldItems, soldTotal, commission, paid, toReceive: roundMoney(soldTotal - commission - paid) };
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Builds the writes that close a settlement. Every piece must already have a final state.
 *
 * @param reseller - reseller
 * @param summary - result of computeSettlement
 * @param piecesByCode - pieces by code
 * @param keepReturned - true to keep the returned pieces in the box, false to send them to the stock
 * @param saleId - id of the new sale document
 * @return list of writes. The sale document is left out when nothing was sold and no money was sent
 */
export function settlementWrites(reseller, summary, piecesByCode, keepReturned, saleId) {
  const now = Date.now();
  const name = firstName(reseller.name);
  const rate = summary.soldTotal > 0 ? summary.commission / summary.soldTotal : 0;
  const writes = [];

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Gives the cost of a piece.
   *
   * @param code - code of the piece
   * @return cost, or 0 when the piece is unknown
   */
  function costOf(code) {
    const piece = piecesByCode.get(code);
    return piece && piece.cost ? piece.cost : 0;
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Adds the write of one piece, when the piece exists.
   *
   * @param item - box item
   * @param data - piece fields to change, without history
   * @param text - history text
   */
  function updatePiece(item, data, text) {
    const piece = piecesByCode.get(item.code);
    if (!piece) return;
    writes.push({ type: 'update', collection: 'pieces', id: item.code, data: { ...data, updatedAt: now, history: withHistory(piece, text) } });
  }

  for (const item of summary.soldItems) {
    updatePiece(item, {
      status: PIECE_STATUS.SOLD, saleId, soldPrice: item.price, soldAt: item.soldAt || now,
      soldChannel: 'reseller', commission: roundMoney(item.price * rate)
    }, 'Vendida por ' + name + ' (acerto)');
    writes.push({ type: 'delete', collection: 'boxItems', id: item.code });
  }
  for (const item of summary.groups.lost) {
    updatePiece(item, { status: PIECE_STATUS.REMOVED, removedReason: LOST_REASON, resellerId: null }, 'Perdida (acerto com ' + name + ')');
    writes.push({ type: 'delete', collection: 'boxItems', id: item.code });
  }
  for (const item of summary.groups.returned) {
    if (keepReturned) {
      if (item.soldAt) writes.push({ type: 'update', collection: 'boxItems', id: item.code, data: { soldAt: null, customer: '', saleId: null } });
      continue;
    }
    updatePiece(item, { status: PIECE_STATUS.STOCK, resellerId: null }, 'Voltou da caixinha da ' + name);
    writes.push({ type: 'delete', collection: 'boxItems', id: item.code });
  }

  if (summary.soldItems.length > 0 || summary.paid !== 0) writes.push({
    type: 'set', collection: 'sales', id: saleId, data: {
      channel: 'reseller', resellerId: reseller.id, resellerName: reseller.name,
      items: summary.soldItems.map((item) => ({ code: item.code, name: item.name, price: item.price, cost: costOf(item.code) })),
      total: summary.soldTotal, commission: summary.commission, paidBefore: summary.paid, received: summary.toReceive,
      returned: summary.groups.returned.map((item) => item.code), lost: summary.groups.lost.map((item) => item.code),
      payment: 'Acerto com ' + name, customer: '', createdAt: now
    }
  });
  writes.push({ type: 'update', collection: 'boxes', id: reseller.id, data: { paid: 0, paidAt: null } });
  return writes;
}
