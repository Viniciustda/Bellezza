/**
 * @file box-add.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Screen to put pieces of the stock in the box of a reseller.
 */

import { useMemo, useState } from 'preact/hooks';
import { useApp } from '../app-context.js';
import { CodeEntry } from '../components/code-entry.jsx';
import { Icon } from '../components/icon.jsx';
import { PieceRow } from '../components/piece-row.jsx';
import { PieceThumb } from '../components/piece-thumb.jsx';
import { ScannerOverlay } from '../components/scanner-overlay.jsx';
import { PIECE_STATUS, STATUS_LABELS, sizeText } from '../data/catalog.js';
import { searchPieces } from '../data/search.js';
import { goBack } from '../services/router.js';
import { firstName, formatMoney, piecesText } from '../services/format.js';

// Convention: pieces offered below the list, as in the sale screen. The search finds the others.
const SUGGESTION_COUNT = 30;

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the screen.
 *
 * @param id - reseller id
 * @return screen element
 */
export function BoxAdd({ id }) {
  const { data, resellers, showMessage, getPiece } = useApp();
  const [codes, setCodes] = useState([]);
  const [search, setSearch] = useState('');
  const [scanning, setScanning] = useState(false);
  const reseller = data.resellersById.get(id);

  const chosen = codes.map((code) => data.piecesByCode.get(code)).filter((piece) => piece && piece.status === PIECE_STATUS.STOCK);
  const value = chosen.reduce((sum, piece) => sum + piece.price, 0);
  const suggestions = useMemo(() => searchPieces(
    data.pieces.filter((piece) => piece.status === PIECE_STATUS.STOCK && !codes.includes(piece.code)),
    search
  ).slice(0, SUGGESTION_COUNT), [data.pieces, codes, search]);

  if (!reseller) {
    return <main class="screen"><h1>{data.loaded ? 'Revendedora não encontrada' : 'Abrindo...'}</h1></main>;
  }
  const name = firstName(reseller.name);

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Adds a piece read by the camera or typed, when it is in the stock.
   *
   * @param code - code of the piece
   * @return text shown under the camera
   */
  function addCode(code) {
    const piece = data.piecesByCode.get(code);
    if (!piece) return 'Não achei a peça ' + code + '.';
    if (piece.status !== PIECE_STATUS.STOCK) return code + ': ' + STATUS_LABELS[piece.status].toLowerCase() + '.';
    if (codes.includes(code)) return code + ' já está na lista.';
    setCodes((current) => [...current, code]);
    return code + ' entrou na lista.';
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Puts the chosen pieces in the box and goes back to the reseller.
   */
  function finish() {
    const moved = resellers.putInBox(reseller, chosen);
    if (moved.length === 0) return;
    const itemsByCode = new Map(moved.map((piece) => [piece.code, { code: piece.code }]));
    showMessage(piecesText(moved.length) + ' na caixinha da ' + name + '.',
      () => resellers.takeFromBox(reseller, moved.map((piece) => getPiece(piece.code)).filter(Boolean), itemsByCode));
    goBack();
  }

  return (
    <main class="screen no-nav">
      <h1>Colocar na caixinha da {name}</h1>
      <div class="split">
        <div class="split-main">
          <div class="desktop-only">
            <CodeEntry onCode={addCode} placeholder="Digite o código da etiqueta (ex.: 104)" />
          </div>
          <button class="button primary large scan-button" onClick={() => setScanning(true)}><Icon name="scan" />Escanear etiquetas</button>
          {chosen.length === 0 && <div class="empty">Digite o código, escaneie a etiqueta ou toque numa peça abaixo.</div>}
          {chosen.map((piece) => (
            <PieceRow key={piece.code} piece={piece} removeLabel="Tirar da lista" onRemove={() => setCodes(codes.filter((code) => code !== piece.code))} />
          ))}
          <section class="field">
            <span class="label">Peças no estoque (toque para adicionar)</span>
            <label class="search">
              <Icon name="search" />
              <input class="input" type="search" value={search} onInput={(event) => setSearch(event.target.value)} placeholder="Nome ou código" aria-label="Procurar peça" />
            </label>
            <div class="chips scroll suggestions">
              {suggestions.map((piece) => (
                <button key={piece.code} class="card suggestion" onClick={() => addCode(piece.code)}>
                  <PieceThumb piece={piece} size="wide" height={64} />
                  <span class="code">{piece.code}</span>
                  <span class="suggestion-name">{piece.name + (sizeText(piece) ? ' · ' + sizeText(piece) : '')}</span>
                  <span class="suggestion-price">{formatMoney(piece.price)}</span>
                </button>
              ))}
              {suggestions.length === 0 && <span class="muted">Nenhuma peça no estoque.</span>}
            </div>
          </section>
        </div>
        <div class="split-side">
          <div class="card total">
            <span class="total-label">{piecesText(chosen.length)}</span>
            <span class="total-value">{formatMoney(value)}</span>
          </div>
          <button class="button primary large" onClick={finish} disabled={chosen.length === 0}>Colocar na caixinha</button>
        </div>
      </div>
      {scanning && <ScannerOverlay title={'Peças para a caixinha da ' + name} onCode={addCode} onClose={() => setScanning(false)} continuous />}
    </main>
  );
}
