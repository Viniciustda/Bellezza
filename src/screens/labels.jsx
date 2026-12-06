/**
 * @file labels.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Labels screen: shows the stickers of a purchase or of chosen pieces and prints them.
 */

import { useApp } from '../app-context.js';
import { Icon } from '../components/icon.jsx';
import { PieceLabel } from '../components/piece-label.jsx';
import { navigate } from '../services/router.js';
import '../styles/labels.css';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the labels screen.
 *
 * @param purchaseId - purchase whose pieces get labels, optional
 * @param codes - list of piece codes that get labels, optional
 * @return screen element
 */
export function Labels({ purchaseId, codes }) {
  const { data } = useApp();
  const pieces = purchaseId
    ? data.pieces.filter((piece) => piece.purchaseId === purchaseId).sort((a, b) => a.number - b.number)
    : codes.map((code) => data.piecesByCode.get(code)).filter(Boolean);
  const count = pieces.length === 1 ? '1 etiqueta' : pieces.length + ' etiquetas';

  return (
    <main class="screen no-nav">
      <div class="no-print" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <h1>Etiquetas prontas</h1>
        <p style={{ fontSize: '16px', lineHeight: 1.45, color: '#333333' }}>
          Cole cada adesivo no verso da cartela da peça. O código impresso é o mesmo do app e vai no certificado de garantia, no campo "Código do produto".
        </p>
      </div>
      <div class="label-sheet">
        {pieces.map((piece) => <PieceLabel key={piece.code} piece={piece} />)}
      </div>
      <div class="no-print" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <button class="button primary large" onClick={() => window.print()} disabled={pieces.length === 0}>
          <Icon name="print" />Imprimir {count}
        </button>
        <button class="button outline" onClick={() => navigate('/pecas', true)}>Ver as peças</button>
      </div>
    </main>
  );
}
