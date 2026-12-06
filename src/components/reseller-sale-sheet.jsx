/**
 * @file reseller-sale-sheet.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Panel where the reseller reviews a sale, writes the customer name and confirms.
 */

import { useState } from 'preact/hooks';
import { Icon } from './icon.jsx';
import { PieceThumb } from './piece-thumb.jsx';
import { commissionOf, roundMoney } from '../data/box-math.js';
import { formatMoney } from '../services/format.js';

// Limit: same customer name size accepted by firestore.rules.
const CUSTOMER_MAX_LENGTH = 80;
// Convention: photo side in the sale panel, smaller than in the box list.
const THUMB_SIDE = 44;

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the sale panel.
 *
 * @param items - box items in the sale
 * @param box - box document with the commission rate
 * @param onRemove - called with the code of a piece taken out of the sale
 * @param onConfirm - called with the customer name
 * @param onCancel - called to go back and pick more pieces
 * @return panel element
 */
export function ResellerSaleSheet({ items, box, onRemove, onConfirm, onCancel }) {
  const [customer, setCustomer] = useState('');
  const total = roundMoney(items.reduce((sum, item) => sum + item.price, 0));
  const commission = commissionOf(total, box ? box.commissionRate : undefined);
  const title = items.length === 1 ? 'Vendi 1 peça' : 'Vendi ' + items.length + ' peças';

  return (
    <div class="overlay" onClick={(event) => event.target === event.currentTarget && onCancel()}>
      <div class="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <div class="sheet-handle" />
        <h2>{title}</h2>
        <div class="sheet-list">
          {items.map((item) => (
            <div key={item.code} class="sheet-item">
              <PieceThumb piece={item} size={THUMB_SIDE} />
              <div class="row-main">
                <span class="row-title">{item.name}</span>
                <span class="code">{item.code}</span>
              </div>
              <span class="row-value">{formatMoney(item.price)}</span>
              <button class="round-button light" onClick={() => onRemove(item.code)} aria-label={'Tirar da venda: ' + item.code}><Icon name="close" /></button>
            </div>
          ))}
        </div>
        <div class="field-row">
          <div class="field"><span class="label">Total</span><span class="sheet-total">{formatMoney(total)}</span></div>
          <div class="field"><span class="label">Sua comissão</span><span class="sheet-total gold-text">{formatMoney(commission)}</span></div>
        </div>
        <label class="field">
          <span class="label">Nome da cliente (se quiser)</span>
          <input class="input" value={customer} onInput={(event) => setCustomer(event.target.value)} placeholder="Ex.: Ana" maxLength={CUSTOMER_MAX_LENGTH} />
        </label>
        <p class="note">Você vai mandar <strong>{formatMoney(total - commission)}</strong> para a Bellezza por esta venda.</p>
        <button class="button primary large" onClick={() => onConfirm(customer)}>Confirmar venda</button>
        <button class="link-button" onClick={onCancel}>Escolher mais peças</button>
      </div>
    </div>
  );
}
