/**
 * @file box-money.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Card with the money of a box: sold, commission, already sent and what is missing.
 */

import { formatMoney } from '../services/format.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the money card.
 *
 * @param summary - object with soldTotal, commission, paid and owed
 * @param soldLabel - text of the sold line
 * @param commissionLabel - text of the commission line
 * @param paidLabel - text of the line with what was already sent
 * @param owedLabel - text of the last line
 * @param extraLabel - text of the last line when more money was sent than owed, "Mandou a mais" by default
 * @param commissionSign - "−" when the commission is taken out of the total, "" to show it as a gain
 * @param dark - true for the black card
 * @return card element
 */
export function BoxMoney({ summary, soldLabel, commissionLabel, paidLabel, owedLabel, extraLabel, commissionSign, dark }) {
  const sign = commissionSign === undefined ? '− ' : commissionSign;
  const extra = summary.owed < 0;
  return (
    <div class={dark ? 'card money dark' : 'card money'}>
      <div class="money-line"><span>{soldLabel}</span><span class="money-strong">{formatMoney(summary.soldTotal)}</span></div>
      <div class="money-line"><span>{commissionLabel}</span><span>{sign + formatMoney(summary.commission)}</span></div>
      <div class="money-line"><span>{paidLabel}</span><span>{'− ' + formatMoney(summary.paid)}</span></div>
      <div class="money-divider" />
      <div class="money-line total-line">
        <span>{extra ? extraLabel || 'Mandou a mais' : owedLabel}</span>
        <span class="money-total">{formatMoney(Math.abs(summary.owed))}</span>
      </div>
    </div>
  );
}
