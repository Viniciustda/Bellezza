/**
 * @file pieces.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Pieces screen: search, filters, order and the choice of pieces to print labels for or to take
 * out of the stock.
 */

import { useMemo, useState } from 'preact/hooks';
import { useApp } from '../app-context.js';
import { ChipGroup } from '../components/chip-group.jsx';
import { Icon } from '../components/icon.jsx';
import { PieceCard } from '../components/piece-card.jsx';
import { CatalogShareSheet } from '../components/catalog-share-sheet.jsx';
import { ReasonSheet } from '../components/reason-sheet.jsx';
import { MATERIALS, PIECE_STATUS, PIECE_TYPES } from '../data/catalog.js';
import { PIECE_ORDER, groupByTypeAndMaterial, sortPieces } from '../data/piece-order.js';
import { searchPieces } from '../data/search.js';
import { navigate } from '../services/router.js';
import { piecesText } from '../services/format.js';

const TYPE_OPTIONS = [{ value: 'all', label: 'Todos' }, ...PIECE_TYPES.map((type) => ({ value: type, label: type }))];
const STATUS_OPTIONS = [
  { value: PIECE_STATUS.STOCK, label: 'No estoque' },
  { value: PIECE_STATUS.RESELLER, label: 'Com revendedoras' },
  { value: PIECE_STATUS.SOLD, label: 'Vendidas' },
  { value: PIECE_STATUS.REMOVED, label: 'Fora do estoque' },
  { value: 'all', label: 'Todas' }
];
const ORDER_OPTIONS = [
  { value: PIECE_ORDER.NEWEST, label: 'Compras mais novas' },
  { value: PIECE_ORDER.OLDEST, label: 'Compras mais antigas' },
  { value: PIECE_ORDER.TYPE, label: 'Por tipo' }
];
// Convention: cards drawn at once, enough for a few screens. More appear with the "show more" button.
const PAGE_SIZE = 120;

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the pieces screen.
 *
 * @return screen element
 */
export function Pieces() {
  const { data, inventory, catalog, stockPieces, showMessage, getPiece } = useApp();
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [status, setStatus] = useState(PIECE_STATUS.STOCK);
  const [order, setOrder] = useState(PIECE_ORDER.NEWEST);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState(() => new Set());
  const [askReason, setAskReason] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const visible = useMemo(() => searchPieces(
    sortPieces(data.pieces.filter((piece) => (status === 'all' || piece.status === status) && (type === 'all' || piece.type === type)), order),
    search
  ), [data.pieces, search, type, status, order]);
  const chosen = [...selected].map((code) => data.piecesByCode.get(code)).filter(Boolean);
  const chosenInStock = chosen.filter((piece) => piece.status === PIECE_STATUS.STOCK);
  const allSelected = visible.length > 0 && visible.every((piece) => selected.has(piece.code));

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Turns the selection mode on or off.
   */
  function toggleSelecting() {
    setSelecting(!selecting);
    setSelected(new Set());
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Opens a piece, or picks it while selecting.
   *
   * @param piece - pressed piece
   */
  function pressPiece(piece) {
    if (!selecting) {
      navigate('/peca/' + piece.code);
      return;
    }
    const next = new Set(selected);
    if (next.has(piece.code)) next.delete(piece.code);
    else next.add(piece.code);
    setSelected(next);
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Picks every piece in the list, or clears the selection when all are picked.
   */
  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(visible.map((piece) => piece.code)));
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Opens the labels of the picked pieces, in code order.
   */
  function printSelected() {
    const codes = chosen.slice().sort((a, b) => a.number - b.number).map((piece) => piece.code);
    navigate('/etiquetas?pecas=' + codes.join(','));
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Takes the picked pieces out of the stock and offers to undo.
   *
   * @param reason - reason chosen by the user
   */
  function removeSelected(reason) {
    const pieces = inventory.removePieces(chosenInStock, reason);
    setAskReason(false);
    setSelecting(false);
    setSelected(new Set());
    const text = pieces.length === 1 ? '1 peça saiu do estoque.' : pieces.length + ' peças saíram do estoque.';
    showMessage(text, () => inventory.undoRemoval(pieces.map((piece) => getPiece(piece.code))));
  }

  const countText = piecesText(visible.length);
  const shown = visible.slice(0, limit);
  const grouped = order === PIECE_ORDER.TYPE && !search.trim();

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Draws the card of one piece.
   *
   * @param piece - piece
   * @return card element
   */
  function card(piece) {
    return (
      <PieceCard key={piece.code} piece={piece} onClick={() => pressPiece(piece)} selecting={selecting} selected={selected.has(piece.code)} />
    );
  }

  return (
    <main class="screen">
      <div class="title-row">
        <h1>Minhas peças</h1>
        <div class="title-actions">
          {!selecting && (
            <button class="chip catalog-chip" onClick={() => setSharing(true)} disabled={!catalog.loaded}><Icon name="whatsapp" size={18} />Catálogo</button>
          )}
          <button class={selecting ? 'chip selected' : 'chip'} style={{ minHeight: '44px', fontWeight: 600 }} onClick={toggleSelecting}>
            {selecting ? 'Cancelar' : 'Selecionar'}
          </button>
        </div>
      </div>
      {selecting && <div class="note">Toque nas peças para imprimir as etiquetas ou para tirar do estoque.</div>}
      <label class="search">
        <Icon name="search" />
        <input class="input" type="search" value={search} onInput={(event) => setSearch(event.target.value)} placeholder="Nome ou código (ex.: 104)" aria-label="Procurar peça" />
      </label>
      <ChipGroup options={TYPE_OPTIONS} value={type} onChange={setType} scroll label="Tipo" />
      <ChipGroup options={STATUS_OPTIONS} value={status} onChange={setStatus} scroll label="Onde está" />
      <ChipGroup options={ORDER_OPTIONS} value={order} onChange={setOrder} scroll label="Ordenar" />
      <div class="list-tools">
        <span class="label">{countText}</span>
        {selecting && visible.length > 0 && (
          <button class="chip" onClick={toggleAll}>{allSelected ? 'Desmarcar tudo' : 'Selecionar tudo (' + visible.length + ')'}</button>
        )}
      </div>
      {data.loaded && data.pieces.length === 0 && (
        <div class="empty">Nenhuma peça cadastrada ainda. Toque em "Nova compra" no Início para cadastrar.</div>
      )}
      {!grouped && <div class="grid">{shown.map(card)}</div>}
      {grouped && groupByTypeAndMaterial(shown).map((group) => (
        <section key={group.type} class="type-group">
          <h2 class="type-title">{group.type}<span class="label">{piecesText(group.count)}</span></h2>
          {group.materials.map((shelf) => (
            <div key={shelf.material} class="type-group">
              <span class="material-title">
                <span class="dot" style={{ background: MATERIALS[shelf.material] ? MATERIALS[shelf.material].dot : '#999999' }} />
                {MATERIALS[shelf.material] ? MATERIALS[shelf.material].label : shelf.material}
              </span>
              <div class="grid">{shelf.pieces.map(card)}</div>
            </div>
          ))}
        </section>
      ))}
      {visible.length > limit && (
        <button class="button quiet" onClick={() => setLimit(limit + PAGE_SIZE)}>Mostrar mais peças</button>
      )}
      {selecting && chosen.length > 0 && (
        <div class="floating selection-bar">
          <span class="selection-text">{chosen.length === 1 ? '1 selecionada' : chosen.length + ' selecionadas'}</span>
          <div class="selection-actions">
            <button class="selection-action light" onClick={printSelected}>Etiquetas</button>
            <button class="selection-action" onClick={() => setAskReason(true)} disabled={chosenInStock.length === 0}>Tirar do estoque</button>
          </div>
        </div>
      )}
      {sharing && (
        <CatalogShareSheet count={stockPieces.length}
          phone={catalog.catalog ? catalog.catalog.phone : ''} onPublish={(phone) => catalog.publish('', phone)}
          onCopied={showMessage} onClose={() => setSharing(false)} />
      )}
      {askReason && <ReasonSheet count={chosenInStock.length} onPick={removeSelected} onCancel={() => setAskReason(false)} />}
    </main>
  );
}
