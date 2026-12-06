/**
 * @file home.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Home screen: the two main actions and the sales of today.
 */

import { useApp } from '../app-context.js';
import { Icon } from '../components/icon.jsx';
import { LegalLinks } from '../components/legal-links.jsx';
import { navigate } from '../services/router.js';
import { formatMoney, formatTime, formatToday, startOfToday } from '../services/format.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Describes the pieces of a sale in one line.
 *
 * @param sale - sale with items
 * @return text such as "Brinco ouro" or "3 peças"
 */
function saleTitle(sale) {
  if (sale.items.length === 0) return 'Acerto sem vendas';
  return sale.items.length === 1 ? sale.items[0].name : sale.items.length + ' peças';
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the home screen.
 *
 * @return screen element
 */
export function Home() {
  const { data, user, storage, showMessage } = useApp();
  const today = startOfToday();
  const sales = data.todaySales.filter((sale) => sale.createdAt >= today);
  const total = sales.reduce((sum, sale) => sum + sale.total, 0);

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Signs out, only with internet so nothing waiting to be sent is lost.
   */
  function signOut() {
    if (!navigator.onLine) {
      showMessage('Conecte na internet antes de sair.');
      return;
    }
    storage.signOut();
  }

  return (
    <main class="screen">
      <div>
        <div class="greeting">Olá! Hoje é {formatToday()}</div>
        <h1 style={{ fontSize: '27px', marginTop: '4px' }}>O que vamos fazer?</h1>
      </div>
      <div class="actions">
        <button class="big-action dark" onClick={() => navigate('/vender')}>
          <span class="big-action-icon"><Icon name="bag" size={28} /></span>
          <span class="big-action-text">
            <span class="big-action-title">Vender</span>
            <span class="big-action-detail">Escaneie a etiqueta da peça</span>
          </span>
        </button>
        <button class="big-action light" onClick={() => navigate('/compra')}>
          <span class="big-action-icon"><Icon name="box" size={28} /></span>
          <span class="big-action-text">
            <span class="big-action-title">Nova compra</span>
            <span class="big-action-detail">Cadastrar peças que chegaram</span>
          </span>
        </button>
      </div>
      <section class="field" style={{ marginTop: '8px', gap: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <h2>Vendas de hoje</h2>
          {sales.length > 0 && <span style={{ fontSize: '17px', fontWeight: 700 }}>{formatMoney(total)}</span>}
        </div>
        {sales.length === 0 && <p class="muted">Nenhuma venda hoje ainda.</p>}
        {sales.map((sale) => (
          <div key={sale.id} class="card row" style={{ padding: '12px 14px' }}>
            <div class="row-main">
              <span class="row-title">{saleTitle(sale)}</span>
              <span class="row-detail">{formatTime(sale.createdAt) + ' · ' + sale.payment + (sale.customer ? ' · ' + sale.customer : '')}</span>
            </div>
            <span class="row-value">{formatMoney(sale.total)}</span>
          </div>
        ))}
      </section>
      {storage.mode === 'cloud' && (
        <p class="account">
          Conta: {user.email} · <button class="link-button" style={{ fontSize: '14px', minHeight: '32px' }} onClick={signOut}>Sair</button>
        </p>
      )}
      <LegalLinks />
    </main>
  );
}
