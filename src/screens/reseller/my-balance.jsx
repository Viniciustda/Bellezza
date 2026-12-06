/**
 * @file my-balance.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Reseller balance: what she sold since the last settlement, her commission and what to send.
 */

import { useApp } from '../../app-context.js';
import { BoxMoney } from '../../components/box-money.jsx';
import { LegalLinks } from '../../components/legal-links.jsx';
import { PieceRow } from '../../components/piece-row.jsx';
import { commissionOf, summarizeBox } from '../../data/box-math.js';
import { COMMISSION_RATE } from '../../data/catalog.js';
import { formatDate, formatMoney } from '../../services/format.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the balance screen.
 *
 * @return screen element
 */
export function MyBalance() {
  const { boxData, sales, storage, user, showMessage } = useApp();
  const summary = summarizeBox(boxData.items, boxData.box);
  const rate = boxData.box && boxData.box.commissionRate !== undefined ? boxData.box.commissionRate : COMMISSION_RATE;

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Tells the owner that the missing value was sent by Pix, with undo.
   */
  function informPix() {
    if (summary.owed <= 0) return;
    const before = summary.paid;
    sales.setPaid(before + summary.owed);
    showMessage('Pix informado. A Bellezza vai conferir.', () => sales.setPaid(before));
  }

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
    if (storage.mode === 'local') storage.viewAsReseller(null);
    else storage.signOut();
  }

  return (
    <main class="screen">
      <h1>Meu saldo</h1>
      <BoxMoney
        summary={summary}
        soldLabel="Vendi desde o último acerto"
        commissionLabel={'Minha comissão (' + Math.round(rate * 100) + '%, fica comigo)'}
        paidLabel="Já mandei"
        owedLabel="Falta mandar para a Bellezza"
        extraLabel="Mandei a mais"
      />
      <button class="button primary large" onClick={informPix} disabled={summary.owed <= 0}>
        {summary.owed > 0 ? 'Já mandei o Pix de ' + formatMoney(summary.owed) : 'Nada a mandar agora'}
      </button>
      <section class="field">
        <h2>Peças que vendi</h2>
        {summary.sold.length === 0 && <p class="muted">Nenhuma venda desde o último acerto.</p>}
        {summary.sold.map((item) => (
          <PieceRow key={item.code} piece={item} detail={'vendida ' + formatDate(item.soldAt) + (item.customer ? ' · ' + item.customer : '') + ' · ganho ' + formatMoney(commissionOf(item.price, rate))} />
        ))}
      </section>
      <p class="account">
        {storage.mode === 'local' ? 'Modo de teste' : 'Conta: ' + user.email} · <button class="link-button small" onClick={signOut}>
          {storage.mode === 'local' ? 'Voltar para a dona' : 'Sair'}
        </button>
      </p>
      <LegalLinks />
    </main>
  );
}
