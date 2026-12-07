/**
 * @file box-math.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Money of a reseller box: what she sold, her commission, what she sent and what is missing.
 */

import { COMMISSION_RATE } from './catalog.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Rounds a value to cents.
 *
 * @param value - value in reais
 * @return value rounded to two decimals
 */
export function roundMoney(value) {
  return Math.round(value * 100) / 100;
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Gives the commission of a sale value.
 *
 * @param value - sale value in reais
 * @param rate - commission rate, the app rate by default
 * @return commission in reais
 */
export function commissionOf(value, rate) {
  return roundMoney(value * (rate === undefined ? COMMISSION_RATE : rate));
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Sums up a box from its items and its box document.
 *
 * @param items - box items, the ones with soldAt were marked as sold by the reseller
 * @param box - box document with paid and commissionRate, or undefined
 * @return object with available, sold, availableValue, soldTotal, commission, paid and owed
 */
export function summarizeBox(items, box) {
  const list = items || [];
  const available = list.filter((item) => !item.soldAt);
  const sold = list.filter((item) => item.soldAt).sort((a, b) => b.soldAt - a.soldAt);
  const soldTotal = roundMoney(sold.reduce((sum, item) => sum + item.price, 0));
  const commission = commissionOf(soldTotal, box ? box.commissionRate : undefined);
  const paid = box && box.paid ? box.paid : 0;
  return {
    available, sold,
    availableValue: roundMoney(available.reduce((sum, item) => sum + item.price, 0)),
    soldTotal, commission, paid,
    owed: roundMoney(soldTotal - commission - paid)
  };
}

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Checks whether a reseller can be closed: no pieces with her and no money to settle.
 *
 * @param items - box items
 * @param box - box document, or undefined
 * @return true when the box is empty and settled
 */
export function canClose(items, box) {
  return (items || []).length === 0 && !(box && box.paid);
}
