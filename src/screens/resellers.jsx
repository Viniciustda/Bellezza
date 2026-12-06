/**
 * @file resellers.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Resellers screen: each reseller with her box and what she still has to send.
 */

import { useApp } from '../app-context.js';
import { Icon } from '../components/icon.jsx';
import { summarizeBox } from '../data/box-math.js';
import { navigate } from '../services/router.js';
import { formatMoney, initials, piecesText } from '../services/format.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the resellers screen.
 *
 * @return screen element
 */
export function Resellers() {
  const { data } = useApp();

  return (
    <main class="screen">
      <h1>Revendedoras</h1>
      {data.resellers.length === 0 && (
        <div class="empty">Nenhuma revendedora ainda. Cadastre a primeira para montar a caixinha dela.</div>
      )}
      <div class="reseller-grid">
        {data.resellers.map((reseller) => {
          const summary = summarizeBox(data.itemsByReseller.get(reseller.id), data.boxesById.get(reseller.id));
          return (
            <button key={reseller.id} class="card reseller-card" onClick={() => navigate('/revendedora/' + reseller.id)}>
              <span class="avatar">{initials(reseller.name)}</span>
              <span class="row-main">
                <span class="row-title">{reseller.name}</span>
                <span class="row-detail">{piecesText(summary.available.length) + ' na caixinha · ' + formatMoney(summary.availableValue)}</span>
              </span>
              <span class="reseller-owed">
                <span class="label">a receber</span>
                <span class="row-value">{formatMoney(Math.max(0, summary.owed))}</span>
              </span>
            </button>
          );
        })}
      </div>
      <button class="button quiet dashed" onClick={() => navigate('/revendedora/nova')}><Icon name="plus" />Nova revendedora</button>
    </main>
  );
}
