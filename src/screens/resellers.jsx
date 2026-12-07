/**
 * @file resellers.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Resellers screen: each active reseller with her box and what she still has to send, and the
 * closed ones on request.
 */

import { useState } from 'preact/hooks';
import { useApp } from '../app-context.js';
import { Icon } from '../components/icon.jsx';
import { summarizeBox } from '../data/box-math.js';
import { navigate } from '../services/router.js';
import { formatDate, formatMoney, initials, piecesText } from '../services/format.js';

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
  const [showClosed, setShowClosed] = useState(false);
  const active = data.resellers.filter((reseller) => !reseller.closedAt);
  const closed = data.resellers.filter((reseller) => reseller.closedAt);

  return (
    <main class="screen">
      <h1>Revendedoras</h1>
      {active.length === 0 && (
        <div class="empty">Nenhuma revendedora ativa. Cadastre uma para montar a caixinha dela.</div>
      )}
      <div class="reseller-grid">
        {active.map((reseller) => {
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
      {closed.length > 0 && (
        <button class="link-button" onClick={() => setShowClosed(!showClosed)}>
          {(showClosed ? 'Esconder encerradas' : 'Ver encerradas') + ' (' + closed.length + ')'}
        </button>
      )}
      {showClosed && (
        <div class="reseller-grid">
          {closed.map((reseller) => (
            <button key={reseller.id} class="card reseller-card closed" onClick={() => navigate('/revendedora/' + reseller.id)}>
              <span class="avatar">{initials(reseller.name)}</span>
              <span class="row-main">
                <span class="row-title">{reseller.name}</span>
                <span class="row-detail">{'Encerrada em ' + formatDate(reseller.closedAt)}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </main>
  );
}
