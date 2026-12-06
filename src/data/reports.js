/**
 * @file reports.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Numbers of the reports screen, computed from the pieces and the reseller boxes.
 */

import { PIECE_STATUS, PIECE_TYPES } from './catalog.js';
import { roundMoney, summarizeBox } from './box-math.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Gives the price a piece was sold for.
 *
 * @param piece - sold piece
 * @return sold price, or the piece price for old sales without it
 */
function priceOf(piece) {
  return piece.soldPrice === undefined ? piece.price : piece.soldPrice;
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Adds up a value over a list of pieces.
 *
 * @param list - pieces
 * @param value - function that gives the value of one piece
 * @return total rounded to cents
 */
function sum(list, value) {
  return roundMoney(list.reduce((total, piece) => total + value(piece), 0));
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Computes the report of one month.
 *
 * Sales by resellers count in the month of the sale, after the settlement.
 *
 * @param pieces - all pieces
 * @param resellers - all resellers
 * @param itemsByReseller - box items by reseller id
 * @param boxesById - box documents by reseller id
 * @param start - time when the month starts
 * @param end - time when the next month starts
 * @return object with sold, soldCount, direct, byResellers, profit, inStock, withResellers, toReceive and byType
 */
export function monthReport(pieces, resellers, itemsByReseller, boxesById, start, end) {
  const sold = pieces.filter((piece) => piece.status === PIECE_STATUS.SOLD && piece.soldAt >= start && piece.soldAt < end);
  const fromResellers = sold.filter((piece) => piece.soldChannel === 'reseller');
  const direct = sold.filter((piece) => piece.soldChannel !== 'reseller');

  const inStock = pieces.filter((piece) => piece.status === PIECE_STATUS.STOCK);
  let withResellersCount = 0;
  let withResellersValue = 0;
  let toReceive = 0;
  for (const reseller of resellers) {
    const summary = summarizeBox(itemsByReseller.get(reseller.id), boxesById.get(reseller.id));
    withResellersCount += summary.available.length;
    withResellersValue += summary.availableValue;
    toReceive += Math.max(0, summary.owed);
  }

  const byType = PIECE_TYPES.map((type) => ({ type, count: sold.filter((piece) => piece.type === type).length }))
    .sort((a, b) => b.count - a.count);

  return {
    sold: sum(sold, priceOf), soldCount: sold.length,
    direct: sum(direct, priceOf), byResellers: sum(fromResellers, priceOf),
    profit: sum(sold, (piece) => priceOf(piece) - (piece.commission || 0) - (piece.cost || 0)),
    inStock: { count: inStock.length, value: sum(inStock, (piece) => piece.price) },
    withResellers: { count: withResellersCount, value: roundMoney(withResellersValue) },
    toReceive: roundMoney(toReceive),
    byType
  };
}
