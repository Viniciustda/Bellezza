/**
 * @file sale.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Sale screen: gather one or more pieces, choose the payment and confirm.
 */

import { useMemo, useState } from 'preact/hooks';
import { useApp } from '../app-context.js';
import { ChipGroup } from '../components/chip-group.jsx';
import { CodeEntry } from '../components/code-entry.jsx';
import { Icon } from '../components/icon.jsx';
import { PieceRow } from '../components/piece-row.jsx';
import { PieceThumb } from '../components/piece-thumb.jsx';
import { ScannerOverlay } from '../components/scanner-overlay.jsx';
import { PAYMENT_METHODS, PIECE_STATUS, STATUS_LABELS, sizeText } from '../data/catalog.js';
import { searchPieces } from '../data/search.js';
import { navigate } from '../services/router.js';
import { formatMoney } from '../services/format.js';

const PAYMENT_OPTIONS = PAYMENT_METHODS.map((method) => ({ value: method, label: method }));
// Convention: pieces offered below the cart. The search finds the others.
const SUGGESTION_COUNT = 30;

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the sale screen.
 *
 * @param initialCodes - codes of the pieces that start in the sale, such as the list a customer sent
 * @return screen element
 */
export function Sale({ initialCodes }) {
  const { data, inventory, showMessage } = useApp();
  const [codes, setCodes] = useState(initialCodes);
  const [payment, setPayment] = useState(PAYMENT_METHODS[0]);
  const [customer, setCustomer] = useState('');
  const [search, setSearch] = useState('');
  const [scanning, setScanning] = useState(false);

  const cart = codes.map((code) => data.piecesByCode.get(code)).filter((piece) => piece && piece.status === PIECE_STATUS.STOCK);
  const total = cart.reduce((sum, piece) => sum + piece.price, 0);
  const unavailable = data.loaded ? initialCodes.filter((code) => {
    const piece = data.piecesByCode.get(code);
    return !piece || piece.status !== PIECE_STATUS.STOCK;
  }) : [];

  const suggestions = useMemo(() => searchPieces(
    data.pieces.filter((piece) => piece.status === PIECE_STATUS.STOCK && !codes.includes(piece.code)),
    search
  ).slice(0, SUGGESTION_COUNT), [data.pieces, codes, search]);

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Adds a piece read by the camera or typed, when it can be sold.
   *
   * @param code - code of the piece
   * @return text shown under the camera
   */
  function addCode(code) {
    const piece = data.piecesByCode.get(code);
    if (!piece) return 'Não achei a peça ' + code + '.';
    if (piece.status !== PIECE_STATUS.STOCK) return code + ': ' + STATUS_LABELS[piece.status].toLowerCase() + '.';
    if (codes.includes(code)) return code + ' já está na venda.';
    setCodes((current) => [...current, code]);
    return code + ' entrou na venda. ' + formatMoney(piece.price);
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Registers the sale and goes back to the home screen.
   */
  function finish() {
    if (cart.length === 0) return;
    inventory.registerSale(cart, payment, customer);
    const count = cart.length === 1 ? '1 peça' : cart.length + ' peças';
    showMessage('Venda registrada: ' + count + ', ' + formatMoney(total) + '.');
    navigate('/', true);
  }

  return (
    <main class="screen no-nav">
      <h1>Nova venda</h1>
      <div class="split">
        <div class="split-main">
          <div class="desktop-only">
            <CodeEntry onCode={addCode} placeholder="Digite o código da etiqueta (ex.: 104)" />
          </div>
          <button class="button primary large scan-button" onClick={() => setScanning(true)}><Icon name="scan" />Escanear etiqueta</button>
          {unavailable.length > 0 && <div class="note">{'Não estão mais no estoque: ' + unavailable.join(', ') + '.'}</div>}
          {cart.length === 0 && <div class="empty">Digite o código, escaneie a etiqueta ou toque numa peça abaixo.</div>}
          {cart.map((piece) => (
            <PieceRow key={piece.code} piece={piece} onRemove={() => setCodes(codes.filter((code) => code !== piece.code))} />
          ))}
          <section class="field">
            <span class="label">Peças no estoque (toque para adicionar)</span>
            <label class="search">
              <Icon name="search" />
              <input class="input" type="search" value={search} onInput={(event) => setSearch(event.target.value)} placeholder="Nome ou código" aria-label="Procurar peça para vender" />
            </label>
            <div class="chips scroll" style={{ gap: '10px', paddingBottom: '2px' }}>
              {suggestions.map((piece) => (
                <button key={piece.code} class="card suggestion" onClick={() => addCode(piece.code)}>
                  <PieceThumb piece={piece} size="wide" height={64} />
                  <span class="code">{piece.code}</span>
                  <span class="suggestion-name">{piece.name + (sizeText(piece) ? ' · ' + sizeText(piece) : '')}</span>
                  <span class="suggestion-price">{formatMoney(piece.price)}</span>
                </button>
              ))}
              {suggestions.length === 0 && <span class="muted">Nenhuma peça encontrada.</span>}
            </div>
          </section>
        </div>
        <div class="split-side">
          <div class="field"><span class="label">Como a cliente pagou</span><ChipGroup options={PAYMENT_OPTIONS} value={payment} onChange={setPayment} label="Pagamento" /></div>
          <label class="field">
            <span class="label">Cliente (se quiser anotar)</span>
            <input class="input" value={customer} onInput={(event) => setCustomer(event.target.value)} placeholder="Nome da cliente" />
          </label>
          <div class="card total">
            <span style={{ fontSize: '17px', fontWeight: 600 }}>Total</span>
            <span class="total-value">{formatMoney(total)}</span>
          </div>
          <button class="button primary large" onClick={finish} disabled={cart.length === 0}>Pronto</button>
        </div>
      </div>
      {scanning && <ScannerOverlay title="Escaneie as peças da venda" onCode={addCode} onClose={() => setScanning(false)} continuous />}
    </main>
  );
}
