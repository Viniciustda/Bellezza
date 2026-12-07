/**
 * @file piece-view.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Screen of one piece: photo, data, where it is, actions and history.
 */

import { useState } from 'preact/hooks';
import { useApp } from '../app-context.js';
import { Icon } from '../components/icon.jsx';
import { PieceThumb } from '../components/piece-thumb.jsx';
import { ReasonSheet } from '../components/reason-sheet.jsx';
import { usePhoto } from '../data/use-photo.js';
import { MATERIALS, PIECE_STATUS, STATUS_LABELS, sizeText } from '../data/catalog.js';
import { navigate } from '../services/router.js';
import { firstName, formatDate, formatMoney } from '../services/format.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the piece screen.
 *
 * @param code - code of the piece
 * @return screen element
 */
export function PieceView({ code }) {
  const { data, inventory, storage, showMessage, getPiece } = useApp();
  const piece = data.piecesByCode.get(code);
  const image = usePhoto(storage, piece ? piece.photoId : null);
  const [askReason, setAskReason] = useState(false);
  const [confirmReturn, setConfirmReturn] = useState(false);

  if (!piece) {
    return (
      <main class="screen">
        <h1>{data.loaded ? 'Peça não encontrada' : 'Abrindo...'}</h1>
        {data.loaded && <p class="muted">Não existe peça com o código {code}.</p>}
      </main>
    );
  }

  const material = MATERIALS[piece.material];
  const size = sizeText(piece);
  const inStock = piece.status === PIECE_STATUS.STOCK;
  let where = STATUS_LABELS[piece.status];
  if (piece.status === PIECE_STATUS.REMOVED && piece.removedReason) where += ' (' + piece.removedReason.toLowerCase() + ')';
  const reseller = piece.status === PIECE_STATUS.RESELLER ? data.resellersById.get(piece.resellerId) : null;
  if (reseller) where = 'Na caixinha da ' + firstName(reseller.name);

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Takes the piece out of the stock and offers to undo.
   *
   * @param reason - reason chosen by the user
   */
  function remove(reason) {
    inventory.removePieces([piece], reason);
    setAskReason(false);
    showMessage(piece.code + ' saiu do estoque.', () => inventory.undoRemoval([getPiece(piece.code)]));
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Puts the piece back in the stock.
   */
  function returnPiece() {
    inventory.returnToStock(piece);
    setConfirmReturn(false);
    showMessage(piece.code + ' voltou para o estoque.');
  }

  return (
    <main class="screen">
      <div class="split media-first">
        <div class="split-media">
          <PieceThumb piece={piece} image={image} size="wide" height={220} />
        </div>
        <div class="split-main">
          <div>
            <span class="code large">Código {piece.code}</span>
            <h1 style={{ marginTop: '10px', fontSize: '24px' }}>{piece.name}</h1>
            <div style={{ fontSize: '30px', fontWeight: 700, marginTop: '6px' }}>{formatMoney(piece.price)}</div>
          </div>
          <div class="chips">
            <span class="tag"><span class="dot" style={{ background: material.dot }} />{material.label}</span>
            <span class="tag">{piece.type}</span>
            {size && <span class="tag">{size}</span>}
            <span class="tag">{piece.audience}</span>
          </div>
          <div class="card" style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
            <div>
              <div class="label">Onde está</div>
              <div style={{ fontSize: '18px', fontWeight: 600, marginTop: '4px' }}>{where}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div class="label">Custo</div>
              <div style={{ fontSize: '16px', fontWeight: 600, marginTop: '4px' }}>{formatMoney(piece.cost)}</div>
            </div>
          </div>
          {inStock && (
            <button class="button primary" onClick={() => navigate('/vender?peca=' + piece.code)}>Vender esta peça</button>
          )}
          <div class="field-row">
            <button class="button outline" style={{ fontSize: '16px' }} onClick={() => navigate('/peca/' + piece.code + '/editar')}>
              <Icon name="edit" />Editar
            </button>
            <button class="button outline" style={{ fontSize: '16px' }} onClick={() => navigate('/etiquetas?pecas=' + piece.code)}>
              <Icon name="print" />Etiqueta
            </button>
          </div>
          {reseller && (
            <button class="button outline" onClick={() => navigate('/revendedora/' + reseller.id)}>Abrir a caixinha da {firstName(reseller.name)}</button>
          )}
          {inStock && <button class="link-button danger" onClick={() => setAskReason(true)}>Tirar do estoque</button>}
          {(piece.status === PIECE_STATUS.REMOVED || piece.status === PIECE_STATUS.SOLD) && !confirmReturn && (
            <button class="link-button" onClick={() => setConfirmReturn(true)}>Voltar para o estoque</button>
          )}
          {confirmReturn && (
            <div class="confirm">
              <p>
                {piece.status === PIECE_STATUS.SOLD
                  ? 'A venda desta peça é desfeita e ela sai dos relatórios. A peça volta para o estoque. Continuar?'
                  : 'A peça volta para o estoque. Continuar?'}
              </p>
              <div class="field-row">
                <button class="button quiet" onClick={() => setConfirmReturn(false)}>Cancelar</button>
                <button class="button primary" onClick={returnPiece}>Voltar para o estoque</button>
              </div>
            </div>
          )}
          <section class="field" style={{ gap: '10px' }}>
            <h2 style={{ marginTop: '6px' }}>Histórico</h2>
            {piece.history.slice().reverse().map((entry, index) => (
              <div key={index} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <span class="dot" style={{ background: 'var(--gold)', marginTop: '6px' }} />
                <div>
                  <div class="label">{formatDate(entry.at)}</div>
                  <div style={{ fontSize: '16px' }}>{entry.text}</div>
                </div>
              </div>
            ))}
          </section>
        </div>
      </div>
      {askReason && <ReasonSheet count={1} onPick={remove} onCancel={() => setAskReason(false)} />}
    </main>
  );
}
