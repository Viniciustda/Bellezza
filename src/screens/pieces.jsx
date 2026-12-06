/**
 * @file pieces.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Pieces screen: search, filters and the choice of pieces to take out of the stock.
 */

import { useMemo, useState } from 'preact/hooks';
import { useApp } from '../app-context.js';
import { ChipGroup } from '../components/chip-group.jsx';
import { Icon } from '../components/icon.jsx';
import { PieceCard } from '../components/piece-card.jsx';
import { ReasonSheet } from '../components/reason-sheet.jsx';
import { PIECE_STATUS, PIECE_TYPES } from '../data/catalog.js';
import { searchPieces } from '../data/search.js';
import { navigate } from '../services/router.js';

const TYPE_OPTIONS = [{ value: 'all', label: 'Todos' }, ...PIECE_TYPES.map((type) => ({ value: type, label: type }))];
const STATUS_OPTIONS = [
  { value: PIECE_STATUS.STOCK, label: 'No estoque' },
  { value: PIECE_STATUS.RESELLER, label: 'Com revendedoras' },
  { value: PIECE_STATUS.SOLD, label: 'Vendidas' },
  { value: PIECE_STATUS.REMOVED, label: 'Fora do estoque' },
  { value: 'all', label: 'Todas' }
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
  const { data, inventory, showMessage, getPiece } = useApp();
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [status, setStatus] = useState(PIECE_STATUS.STOCK);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState(() => new Set());
  const [askReason, setAskReason] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const visible = useMemo(() => searchPieces(
    data.pieces.filter((piece) => (status === 'all' || piece.status === status) && (type === 'all' || piece.type === type)),
    search
  ), [data.pieces, search, type, status]);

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
   * @brief Takes the picked pieces out of the stock and offers to undo.
   *
   * @param reason - reason chosen by the user
   */
  function removeSelected(reason) {
    const pieces = inventory.removePieces([...selected].map((code) => data.piecesByCode.get(code)).filter(Boolean), reason);
    setAskReason(false);
    setSelecting(false);
    setSelected(new Set());
    const text = pieces.length === 1 ? '1 peça saiu do estoque.' : pieces.length + ' peças saíram do estoque.';
    showMessage(text, () => inventory.undoRemoval(pieces.map((piece) => getPiece(piece.code))));
  }

  const countText = visible.length === 1 ? '1 peça' : visible.length + ' peças';

  return (
    <main class="screen">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
        <h1>Minhas peças</h1>
        <button class={selecting ? 'chip selected' : 'chip'} style={{ minHeight: '44px', fontWeight: 600 }} onClick={toggleSelecting}>
          {selecting ? 'Cancelar' : 'Selecionar'}
        </button>
      </div>
      {selecting && <div class="note">Toque nas peças que quer tirar do estoque.</div>}
      <label class="search">
        <Icon name="search" />
        <input class="input" type="search" value={search} onInput={(event) => setSearch(event.target.value)} placeholder="Nome ou código (ex.: 104)" aria-label="Procurar peça" />
      </label>
      <ChipGroup options={TYPE_OPTIONS} value={type} onChange={setType} scroll label="Tipo" />
      <ChipGroup options={STATUS_OPTIONS} value={status} onChange={setStatus} scroll label="Onde está" />
      <div class="label">{countText}</div>
      {data.loaded && data.pieces.length === 0 && (
        <div class="empty">Nenhuma peça cadastrada ainda. Toque em "Nova compra" no Início para cadastrar.</div>
      )}
      <div class="grid">
        {visible.slice(0, limit).map((piece) => (
          <PieceCard
            key={piece.code}
            piece={piece}
            onClick={() => pressPiece(piece)}
            selecting={selecting}
            selected={selected.has(piece.code)}
            disabled={piece.status !== PIECE_STATUS.STOCK}
          />
        ))}
      </div>
      {visible.length > limit && (
        <button class="button quiet" onClick={() => setLimit(limit + PAGE_SIZE)}>Mostrar mais peças</button>
      )}
      {selecting && selected.size > 0 && (
        <div class="floating selection-bar">
          <span class="selection-text">{selected.size === 1 ? '1 selecionada' : selected.size + ' selecionadas'}</span>
          <button class="selection-action" onClick={() => setAskReason(true)}>Tirar do estoque</button>
        </div>
      )}
      {askReason && <ReasonSheet count={selected.size} onPick={removeSelected} onCancel={() => setAskReason(false)} />}
    </main>
  );
}
