/**
 * @file my-box.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Reseller box: search and filter the pieces, gather the ones sold and confirm the sale.
 */

import { useMemo, useState } from 'preact/hooks';
import { useApp } from '../../app-context.js';
import { ChipGroup } from '../../components/chip-group.jsx';
import { CodeEntry } from '../../components/code-entry.jsx';
import { Icon } from '../../components/icon.jsx';
import { PieceThumb } from '../../components/piece-thumb.jsx';
import { ResellerSaleSheet } from '../../components/reseller-sale-sheet.jsx';
import { ScannerOverlay } from '../../components/scanner-overlay.jsx';
import { commissionOf, summarizeBox } from '../../data/box-math.js';
import { PIECE_TYPES, sizeText } from '../../data/catalog.js';
import { searchPieces } from '../../data/search.js';
import { CatalogShareSheet } from '../../components/catalog-share-sheet.jsx';
import { firstName, formatMoney, piecesText } from '../../services/format.js';
import { navigate } from '../../services/router.js';

// Convention: photo side in the box list, large enough to recognize the piece.
const THUMB_SIDE = 64;

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the box screen.
 *
 * @param initialCodes - codes that start in the sale, such as the list a customer sent
 * @return screen element
 */
export function MyBox({ initialCodes }) {
  const { boxData, sales, profile, catalog, showMessage } = useApp();
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [codes, setCodes] = useState(initialCodes);
  const [sharing, setSharing] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const summary = summarizeBox(boxData.items, boxData.box);
  const availableByCode = new Map(summary.available.map((item) => [item.code, item]));
  const cart = codes.map((code) => availableByCode.get(code)).filter(Boolean);
  const cartTotal = cart.reduce((sum, item) => sum + item.price, 0);
  const unavailable = boxData.loaded ? initialCodes.filter((code) => !availableByCode.has(code)) : [];

  const typeOptions = useMemo(() => [
    { value: 'all', label: 'Todas' },
    ...PIECE_TYPES.filter((name) => summary.available.some((item) => item.type === name)).map((name) => ({ value: name, label: name }))
  ], [boxData.items]);
  const visible = searchPieces(summary.available.filter((item) => type === 'all' || item.type === type), search);

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Puts a piece in the sale or takes it out.
   *
   * @param code - code of the piece
   */
  function toggle(code) {
    setCodes((current) => (current.includes(code) ? current.filter((other) => other !== code) : [...current, code]));
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Adds a piece read by the camera or typed to the sale.
   *
   * @param code - code of the piece
   * @return text shown under the camera
   */
  function addCode(code) {
    const item = availableByCode.get(code);
    if (!item) {
      const sold = boxData.items.some((other) => other.code === code);
      return sold ? code + ' já está marcada como vendida.' : 'Essa peça não está na sua caixinha.';
    }
    if (codes.includes(code)) return code + ' já está nesta venda.';
    setCodes((current) => [...current, code]);
    return item.name + ' entrou na venda.';
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Saves the WhatsApp in the profile when it changed and opens the catalog.
   *
   * @param phone - WhatsApp typed in the share panel
   * @return catalog link
   */
  function publishCatalog(phone) {
    if (phone !== profile.phone) profile.save({ name: profile.name, city: profile.city, phone });
    return catalog.publish(firstName(profile.name), phone);
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Marks the pieces of the sale as sold and offers to undo.
   *
   * @param customer - customer name, may be empty
   */
  function confirm(customer) {
    const marked = sales.markSold(cart, customer);
    const total = marked.reduce((sum, item) => sum + item.price, 0);
    const commission = commissionOf(total, boxData.box ? boxData.box.commissionRate : undefined);
    setCodes([]);
    setReviewing(false);
    if (initialCodes.length > 0) navigate('/', true);
    showMessage((marked.length === 1 ? 'Venda anotada' : piecesText(marked.length) + ' vendidas') + '. Sua comissão: ' + formatMoney(commission) + '.',
      () => sales.unmarkSold(marked));
  }

  if (!boxData.loaded) return <main class="screen"><h1>Abrindo...</h1></main>;

  return (
    <main class="screen">
      <div class="title-row">
        <div>
          <h1>Minha caixinha</h1>
          <div class="muted subtitle">{piecesText(summary.available.length) + ' · ' + formatMoney(summary.availableValue) + ' em peças'}</div>
        </div>
        <button class="chip catalog-chip" onClick={() => setSharing(true)} disabled={!catalog.loaded || !profile.loaded}><Icon name="whatsapp" size={18} />Catálogo</button>
      </div>
      {unavailable.length > 0 && <div class="note">{'Não estão mais na sua caixinha: ' + unavailable.join(', ') + '.'}</div>}
      <div class="desktop-only">
        <CodeEntry onCode={addCode} placeholder="Código da peça vendida (ex.: 104)" />
      </div>
      <button class="button primary large scan-button" onClick={() => setScanning(true)}><Icon name="scan" />Escanear peças vendidas</button>
      <label class="search">
        <Icon name="search" />
        <input class="input" type="search" value={search} onInput={(event) => setSearch(event.target.value)} placeholder="Procurar por nome ou código" aria-label="Procurar peça" />
      </label>
      {typeOptions.length > 2 && <ChipGroup options={typeOptions} value={type} onChange={setType} scroll label="Tipo" />}
      {summary.available.length === 0 && (
        <div class="empty">{summary.sold.length > 0 ? 'Você vendeu tudo! Combine o acerto com a Bellezza.' : 'Sua caixinha está vazia.'}</div>
      )}
      {summary.available.length > 0 && visible.length === 0 && <div class="empty">Nenhuma peça encontrada.</div>}
      <div class="box-list">
        {visible.map((item) => {
          const inSale = codes.includes(item.code);
          return (
            <div key={item.code} class={inSale ? 'card box-item in-sale' : 'card box-item'}>
              <PieceThumb piece={item} size={THUMB_SIDE} />
              <div class="row-main">
                <span class="row-title">{item.name + (sizeText(item) ? ' · ' + sizeText(item) : '')}</span>
                <span class="code">{item.code}</span>
                <span class="box-price">{formatMoney(item.price)}</span>
              </div>
              <button class={inSale ? 'sold-button on' : 'sold-button'} onClick={() => toggle(item.code)} aria-pressed={inSale}>
                {inSale ? '✓ Na venda' : 'Vendi'}
              </button>
            </div>
          );
        })}
      </div>
      {cart.length > 0 && !reviewing && !scanning && (
        <div class="floating selection-bar">
          <span class="selection-text">{piecesText(cart.length) + ' na venda · ' + formatMoney(cartTotal)}</span>
          <button class="selection-action" onClick={() => setReviewing(true)}>Concluir venda</button>
        </div>
      )}
      {reviewing && cart.length > 0 && (
        <ResellerSaleSheet items={cart} box={boxData.box} onRemove={toggle} onConfirm={confirm} onCancel={() => setReviewing(false)} />
      )}
      {sharing && (
        <CatalogShareSheet count={summary.available.length} phone={profile.phone} onPublish={publishCatalog}
          onCopied={showMessage} onClose={() => setSharing(false)} />
      )}
      {scanning && (
        <ScannerOverlay title="Escanear peças vendidas" onCode={addCode} continuous
          onClose={() => { setScanning(false); if (codes.length > 0) setReviewing(true); }} />
      )}
    </main>
  );
}
