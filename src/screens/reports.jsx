/**
 * @file reports.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Reports screen: sales and profit of a month, where the pieces are and what is still to receive.
 */

import { useMemo, useState } from 'preact/hooks';
import { useApp } from '../app-context.js';
import { Icon } from '../components/icon.jsx';
import { monthReport } from '../data/reports.js';
import { formatMoney, formatMonth, piecesText, startOfMonth } from '../services/format.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the reports screen.
 *
 * @return screen element
 */
export function Reports() {
  const { data } = useApp();
  const [offset, setOffset] = useState(0);
  const start = startOfMonth(offset);
  const report = useMemo(
    () => monthReport(data.pieces, data.resellers, data.itemsByReseller, data.boxesById, start, startOfMonth(offset + 1)),
    [data.pieces, data.resellers, data.itemsByReseller, data.boxesById, offset]
  );
  const most = Math.max(1, ...report.byType.map((entry) => entry.count));

  return (
    <main class="screen">
      <div class="title-row">
        <h1>Relatórios</h1>
        <div class="month-picker">
          <button class="round-button light" onClick={() => setOffset(offset - 1)} aria-label="Mês anterior"><Icon name="back" /></button>
          <span class="month-name">{formatMonth(start)}</span>
          <button class="round-button light" onClick={() => setOffset(offset + 1)} disabled={offset >= 0} aria-label="Próximo mês"><Icon name="chevron" /></button>
        </div>
      </div>
      <section class="field">
        <h2>{offset === 0 ? 'Este mês' : 'Vendas do mês'}</h2>
        <div class="stat-grid">
          <div class="card stat dark">
            <span class="stat-label">Vendi</span>
            <span class="stat-value">{formatMoney(report.sold)}</span>
            <span class="stat-detail">{piecesText(report.soldCount)}</span>
          </div>
          <div class="card stat gold">
            <span class="stat-label">Lucro</span>
            <span class="stat-value">{formatMoney(report.profit)}</span>
            <span class="stat-detail">já sem custo e comissões</span>
          </div>
          <div class="card stat">
            <span class="stat-label">Vendas diretas</span>
            <span class="stat-value small">{formatMoney(report.direct)}</span>
          </div>
          <div class="card stat">
            <span class="stat-label">Pelas revendedoras</span>
            <span class="stat-value small">{formatMoney(report.byResellers)}</span>
            <span class="stat-detail">entram depois do acerto</span>
          </div>
        </div>
      </section>
      <div class="report-columns">
        <section class="field">
          <h2>Onde estão minhas peças</h2>
          <div class="stat-grid">
            <div class="card stat">
              <span class="stat-label">Comigo</span>
              <span class="stat-value small">{piecesText(report.inStock.count)}</span>
              <span class="stat-detail">valem {formatMoney(report.inStock.value)}</span>
            </div>
            <div class="card stat">
              <span class="stat-label">Com revendedoras</span>
              <span class="stat-value small">{piecesText(report.withResellers.count)}</span>
              <span class="stat-detail">valem {formatMoney(report.withResellers.value)}</span>
            </div>
          </div>
          <h2 class="spaced">A receber</h2>
          <div class="card stat row-stat">
            <span class="stat-detail">Das revendedoras, pelo que elas já marcaram como vendido</span>
            <span class="stat-value small">{formatMoney(report.toReceive)}</span>
          </div>
        </section>
        <section class="field">
          <h2>O que mais vendeu</h2>
          <div class="card bars">
            {report.byType.map((entry) => (
              <div key={entry.type} class="bar-row">
                <span class="bar-label">{entry.type}</span>
                <span class="bar-track"><span class="bar-fill" style={{ width: (entry.count / most) * 100 + '%' }} /></span>
                <span class="bar-count">{entry.count}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
