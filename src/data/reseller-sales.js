/**
 * @file reseller-sales.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Reseller operations: mark pieces of her box as sold and tell the owner she sent money.
 *
 * The database rules let the reseller change only these fields of her own box.
 */

import { roundMoney } from './box-math.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Creates the reseller operations over a storage.
 *
 * @param storage - storage object
 * @param resellerId - id of the signed in reseller
 * @param onError - called with the error when the cloud refuses a write
 * @return object with the operations
 */
export function createResellerSales(storage, resellerId, onError) {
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
     * @brief Marks box items as sold in one sale.
     *
     * @param items - box items sold
     * @param customer - customer name, may be empty
     * @return items marked
     */
    markSold(items, customer) {
      const saleId = storage.newId();
      const now = Date.now();
      const open = items.filter((item) => !item.soldAt);
      send(open.map((item) => ({
        type: 'update', collection: 'boxItems', id: item.code, data: { soldAt: now, customer: customer.trim(), saleId }
      })));
      return open;
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Undoes the sale mark of box items.
     *
     * @param items - box items to put back in the box
     */
    unmarkSold(items) {
      send(items.map((item) => ({
        type: 'update', collection: 'boxItems', id: item.code, data: { soldAt: null, customer: '', saleId: null }
      })));
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Saves the total the reseller says she already sent to the owner.
     *
     * @param paid - new total sent since the last settlement
     */
    setPaid(paid) {
      send([{ type: 'update', collection: 'boxes', id: resellerId, data: { paid: roundMoney(Math.max(0, paid)), paidAt: Date.now() } }]);
    }
  };
}
