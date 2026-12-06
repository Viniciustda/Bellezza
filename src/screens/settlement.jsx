/**
 * @file settlement.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Settlement screen: the owner scans the pieces that came back, decides the missing ones and
 * receives the money.
 */

import { useRef, useState } from 'preact/hooks';
import { useApp } from '../app-context.js';
import { BoxMoney } from '../components/box-money.jsx';
import { ChipGroup } from '../components/chip-group.jsx';
import { CodeEntry } from '../components/code-entry.jsx';
import { Icon } from '../components/icon.jsx';
import { PieceRow } from '../components/piece-row.jsx';
import { ScannerOverlay } from '../components/scanner-overlay.jsx';
import { COMMISSION_RATE } from '../data/catalog.js';
import { OUTCOME, computeSettlement } from '../data/settlement.js';
import { goBack } from '../services/router.js';
import { firstName, formatDate, formatMoney, piecesText } from '../services/format.js';

const DESTINATION_OPTIONS = [
  { value: 'stock', label: 'Voltam para o meu estoque' },
  { value: 'box', label: 'Ficam na caixinha' }
];

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the settlement screen.
 *
 * @param id - reseller id
 * @return screen element
 */
export function Settlement({ id }) {
  const { data, resellers, showMessage } = useApp();
  const [decisions, setDecisions] = useState({});
  const [destination, setDestination] = useState('stock');
  const [scanning, setScanning] = useState(false);
  const done = useRef(false);
  const reseller = data.resellersById.get(id);

  if (!reseller) {
    return <main class="screen"><h1>{data.loaded ? 'Revendedora não encontrada' : 'Abrindo...'}</h1></main>;
  }

  const items = data.itemsByReseller.get(id) || [];
  const box = data.boxesById.get(id);
  const summary = computeSettlement(items, decisions, box);
  const { groups } = summary;
  const name = firstName(reseller.name);
  const rate = Math.round((box && box.commissionRate !== undefined ? box.commissionRate : COMMISSION_RATE) * 100);

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Sets or clears the decision of one piece.
   *
   * @param code - code of the piece
   * @param outcome - state from OUTCOME, or null to clear
   */
  function decide(code, outcome) {
    setDecisions((current) => {
      const next = { ...current };
      if (outcome) next[code] = outcome;
      else delete next[code];
      return next;
    });
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Marks a piece read by the camera or typed as returned.
   *
   * @param code - code of the piece
   * @return text shown under the camera
   */
  function returned(code) {
    const item = items.find((entry) => entry.code === code);
    if (!item) return code + ' não está na caixinha da ' + name + '.';
    if (decisions[code] === OUTCOME.RETURNED) return code + ' já foi conferida.';
    decide(code, OUTCOME.RETURNED);
    return item.soldAt ? code + ' voltou, mas ela tinha marcado como vendida.' : code + ' voltou.';
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Closes the settlement and goes back to the reseller.
   */
  function finish() {
    if (groups.pending.length > 0 || done.current) return;
    done.current = true;
    resellers.settle(reseller, summary, data.piecesByCode, destination === 'box');
    let money = 'Nada a receber.';
    if (summary.toReceive > 0) money = 'Receber: ' + formatMoney(summary.toReceive) + '.';
    if (summary.toReceive < 0) money = 'Devolver para ela: ' + formatMoney(-summary.toReceive) + '.';
    showMessage('Acerto com ' + name + ' concluído. ' + money);
    goBack();
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Draws the button that clears a decision.
   *
   * @param code - code of the piece
   * @return button element
   */
  function changeButton(code) {
    return <button class="small-button" onClick={() => decide(code, null)}>Mudar</button>;
  }

  const finishText = groups.pending.length > 0
    ? 'Falta decidir ' + piecesText(groups.pending.length)
    : 'Concluir acerto' + (summary.toReceive > 0 ? ' e receber ' + formatMoney(summary.toReceive) : '');

  return (
    <main class="screen no-nav">
      <div>
        <h1>Acerto com {name}</h1>
        <p class="lead">Escaneie cada peça que voltou na caixinha. Não importa se ela marcou ou não no app: a conferência é o que vale.</p>
      </div>
      <div class="split">
        <div class="split-main">
          <div class="desktop-only">
            <CodeEntry onCode={returned} placeholder="Código da peça que voltou (ex.: 104)" />
          </div>
          <button class="button primary large scan-button" onClick={() => setScanning(true)}><Icon name="scan" />Escanear peça que voltou</button>

          <section class="field group pending">
            <h2>{'Não voltou e ela não marcou · ' + piecesText(groups.pending.length)}</h2>
            {groups.pending.length > 0 && <p class="hint">{'Pergunte à ' + name + ': vendeu e esqueceu de marcar, ou perdeu?'}</p>}
            {groups.pending.length === 0 && <p class="muted">Nenhuma peça nessa situação.</p>}
            {groups.pending.map((item) => (
              <div key={item.code} class="decision">
                <PieceRow piece={item} />
                <div class="decision-buttons">
                  <button class="small-button" onClick={() => decide(item.code, OUTCOME.SOLD)}>Vendeu</button>
                  <button class="small-button" onClick={() => decide(item.code, OUTCOME.RETURNED)}>Voltou</button>
                  <button class="small-button danger" onClick={() => decide(item.code, OUTCOME.LOST)}>Perdeu</button>
                </div>
              </div>
            ))}
          </section>

          <section class="field group">
            <h2>{'Ela marcou como vendida · ' + piecesText(groups.marked.length)}</h2>
            {groups.marked.length === 0 && <p class="muted">Nenhuma.</p>}
            {groups.marked.length > 0 && <p class="hint">Se alguma dessas voltar na caixinha, escaneie: o app avisa da diferença.</p>}
            {groups.marked.map((item) => (
              <PieceRow key={item.code} piece={item} detail={formatDate(item.soldAt) + (item.customer ? ' · ' + item.customer : '')} />
            ))}
          </section>

          {groups.sold.length > 0 && (
            <section class="field group">
              <h2>{'Vendidas (decidido agora) · ' + piecesText(groups.sold.length)}</h2>
              {groups.sold.map((item) => <PieceRow key={item.code} piece={item} detail="ela não tinha marcado">{changeButton(item.code)}</PieceRow>)}
            </section>
          )}

          <section class="field group returned">
            <h2>{'Voltaram · ' + piecesText(groups.returned.length)}</h2>
            {groups.returned.length === 0 && <p class="muted">Escaneie as peças que ela devolveu.</p>}
            {groups.returned.map((item) => (
              <PieceRow key={item.code} piece={item} detail={item.soldAt ? 'ela tinha marcado como vendida' : ''}>{changeButton(item.code)}</PieceRow>
            ))}
          </section>

          {groups.lost.length > 0 && (
            <section class="field group lost">
              <h2>{'Perdidas · ' + piecesText(groups.lost.length)}</h2>
              {groups.lost.map((item) => <PieceRow key={item.code} piece={item}>{changeButton(item.code)}</PieceRow>)}
            </section>
          )}
        </div>
        <div class="split-side">
          <div class="field">
            <span class="label">As peças que voltaram</span>
            <ChipGroup options={DESTINATION_OPTIONS} value={destination} onChange={setDestination} label="Destino das peças que voltaram" />
          </div>
          <BoxMoney
            summary={{ ...summary, owed: summary.toReceive }}
            soldLabel="Total vendido"
            commissionLabel={'Comissão de ' + name + ' (' + rate + '%)'}
            paidLabel="Já mandou antes"
            owedLabel="Falta receber"
            dark
          />
          {summary.paid > 0 && <p class="hint">{name + ' disse que já mandou ' + formatMoney(summary.paid) + '. Confira se o dinheiro chegou antes de concluir.'}</p>}
          <button class="button primary large" onClick={finish} disabled={groups.pending.length > 0 || items.length === 0}>{finishText}</button>
        </div>
      </div>
      {scanning && <ScannerOverlay title={'Peças que voltaram de ' + name} onCode={returned} onClose={() => setScanning(false)} continuous />}
    </main>
  );
}
