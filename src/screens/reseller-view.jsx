/**
 * @file reseller-view.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Screen of one reseller: money of the box, actions, app access, the pieces with her and the
 * option to close or reopen her.
 */

import { useState } from 'preact/hooks';
import { useApp } from '../app-context.js';
import { BoxMoney } from '../components/box-money.jsx';
import { Icon } from '../components/icon.jsx';
import { PieceRow } from '../components/piece-row.jsx';
import { ScannerOverlay } from '../components/scanner-overlay.jsx';
import { canClose, summarizeBox } from '../data/box-math.js';
import { COMMISSION_RATE } from '../data/catalog.js';
import { navigate } from '../services/router.js';
import { copyText, inviteLink, whatsappLink } from '../services/share.js';
import { firstName, formatDate, formatMoney, initials, piecesText } from '../services/format.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Writes the WhatsApp message with the list of pieces in the box.
 *
 * @param reseller - reseller
 * @param available - box items not sold
 * @return message text
 */
function boxMessage(reseller, available) {
  const lines = available.map((item) => item.code + ' · ' + item.name + ' · ' + formatMoney(item.price));
  return 'Oi, ' + firstName(reseller.name) + '! Sua caixinha Bellezza tem ' + piecesText(available.length) + ':\n' + lines.join('\n');
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the reseller screen.
 *
 * @param id - reseller id
 * @return screen element
 */
export function ResellerView({ id }) {
  const { data, resellers, storage, showMessage, getPiece } = useApp();
  const [removing, setRemoving] = useState(false);
  const [confirmRenew, setConfirmRenew] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const reseller = data.resellersById.get(id);

  if (!reseller) {
    return <main class="screen"><h1>{data.loaded ? 'Revendedora não encontrada' : 'Abrindo...'}</h1></main>;
  }

  const items = data.itemsByReseller.get(id) || [];
  const itemsByCode = new Map(items.map((item) => [item.code, item]));
  const box = data.boxesById.get(id);
  const summary = summarizeBox(items, box);
  const member = data.members.find((item) => item.resellerId === id);
  const name = firstName(reseller.name);
  const link = reseller.inviteToken ? inviteLink(reseller.inviteToken) : '';
  const rate = Math.round((box && box.commissionRate !== undefined ? box.commissionRate : COMMISSION_RATE) * 100);

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Takes pieces out of the box and offers to undo.
   *
   * @param pieces - pieces to take out
   * @return pieces taken out
   */
  function takeOut(pieces) {
    const taken = resellers.takeFromBox(reseller, pieces, itemsByCode);
    if (taken.length > 0) {
      const text = taken.length === 1 ? taken[0].code + ' saiu da caixinha da ' + name + '.' : piecesText(taken.length) + ' saíram da caixinha.';
      showMessage(text, () => resellers.putInBox(reseller, taken.map((piece) => getPiece(piece.code)).filter(Boolean)));
    }
    return taken;
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Takes out the piece read by the camera or typed.
   *
   * @param code - code of the piece
   * @return text shown under the camera
   */
  function takeScanned(code) {
    const item = itemsByCode.get(code);
    if (!item) return code + ' não está na caixinha da ' + name + '.';
    if (item.soldAt) return code + ' foi marcada como vendida. Resolva no acerto.';
    const piece = data.piecesByCode.get(code);
    if (!piece || takeOut([piece]).length === 0) return 'Não deu para tirar ' + code + '.';
    return code + ' saiu da caixinha.';
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Copies the invite link.
   */
  async function copyLink() {
    showMessage(await copyText(link) ? 'Link copiado.' : 'Não deu para copiar. Use o botão do WhatsApp.');
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Creates a new invite link, cutting the access of the current account.
   */
  function renew() {
    resellers.renewInvite(reseller, data.members);
    setConfirmRenew(false);
    showMessage('Link novo criado. Mande para ' + name + '.');
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Asks to confirm the closing, or says what is missing to close.
   */
  function askClose() {
    if (!canClose(items, box)) {
      showMessage('Para encerrar, tire todas as peças da caixinha e faça o acerto antes.');
      return;
    }
    setConfirmClose(true);
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Closes the reseller and goes back to the list, with undo.
   */
  function close() {
    resellers.closeReseller(reseller, data.members);
    setConfirmClose(false);
    navigate('/revendedoras', true);
    showMessage(name + ' foi encerrada.', () => resellers.reopenReseller(reseller));
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Draws the button that closes the reseller and its confirmation.
   *
   * @return element
   */
  function renderClose() {
    if (!confirmClose) {
      return <button class="link-button danger" onClick={askClose}>Encerrar revendedora</button>;
    }
    return (
      <div class="confirm">
        <p>{name + ' perde o acesso ao app e sai da lista. As vendas e os acertos dela continuam nos relatórios. Dá para reativar depois.'}</p>
        <div class="field-row">
          <button class="button quiet" onClick={() => setConfirmClose(false)}>Cancelar</button>
          <button class="button danger" onClick={close}>Encerrar</button>
        </div>
      </div>
    );
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Draws the card with the access of the reseller to her app.
   *
   * @return card element
   */
  function renderAccess() {
    return (
      <section class="card access-card">
        <span class="label">App da revendedora</span>
        {member ? (
          <p>{'Entrou com ' + (member.email || 'a conta Google dela') + ' em ' + formatDate(member.joinedAt) + '.'}</p>
        ) : (
          <>
            <p>Mande este link para {name}. Ela abre e entra com a conta Google dela.</p>
            <div class="field-row">
              <button class="button quiet" onClick={copyLink} disabled={!link}><Icon name="copy" />Copiar</button>
              <a class="button quiet" href={whatsappLink(reseller.phone, inviteText)} target="_blank" rel="noopener"><Icon name="whatsapp" />WhatsApp</a>
            </div>
          </>
        )}
        {confirmRenew ? (
          <div class="confirm">
            <p>O link antigo para de funcionar{member ? ' e a conta atual perde o acesso' : ''}. Continuar?</p>
            <div class="field-row">
              <button class="button quiet" onClick={() => setConfirmRenew(false)}>Cancelar</button>
              <button class="button primary" onClick={renew}>Criar link novo</button>
            </div>
          </div>
        ) : (
          <button class="link-button" onClick={() => setConfirmRenew(true)}>{member ? 'Trocar a conta dela' : 'Criar link novo'}</button>
        )}
        {storage.mode === 'local' && (
          <button class="button quiet" onClick={() => storage.viewAsReseller(id)}>Ver o app como {name} (teste)</button>
        )}
      </section>
    );
  }

  if (reseller.closedAt) {
    return (
      <main class="screen narrow">
        <div class="profile">
          <span class="avatar large">{initials(reseller.name)}</span>
          <div class="row-main">
            <h1>{reseller.name}</h1>
            <span class="muted">{'Encerrada em ' + formatDate(reseller.closedAt)}</span>
          </div>
        </div>
        <p class="lead">As vendas e os acertos dela continuam nos relatórios. Ao reativar, ela ganha um link novo para entrar no app.</p>
        <button class="button primary" onClick={() => { resellers.reopenReseller(reseller); showMessage(name + ' foi reativada.'); }}>Reativar revendedora</button>
      </main>
    );
  }

  const inviteText = 'Oi, ' + name + '! Este é o seu acesso ao app da Bellezza: ' + link + '\nAbra o link e entre com a sua conta Google.';

  return (
    <main class="screen">
      <div class="profile">
        <span class="avatar large">{initials(reseller.name)}</span>
        <div class="row-main">
          <h1>{reseller.name}</h1>
          <span class="muted">{(reseller.city ? reseller.city + ' · ' : '') + 'comissão de ' + rate + '%'}</span>
        </div>
        <a class="round-button light" href={whatsappLink(reseller.phone, boxMessage(reseller, summary.available))} target="_blank" rel="noopener" aria-label="Mandar a lista da caixinha no WhatsApp">
          <Icon name="whatsapp" />
        </a>
        <button class="round-button light" onClick={() => navigate('/revendedora/' + id + '/editar')} aria-label="Editar dados"><Icon name="edit" /></button>
      </div>
      <div class="split side-first">
        <div class="split-main">
          {summary.sold.length > 0 && (
            <section class="field">
              <h2>Ela marcou como vendidas</h2>
              {summary.sold.map((item) => (
                <PieceRow key={item.code} piece={item} onOpen={() => navigate('/peca/' + item.code)}
                  detail={formatDate(item.soldAt) + (item.customer ? ' · ' + item.customer : '')} />
              ))}
            </section>
          )}
          <section class="field">
            <h2>{'Na caixinha: ' + piecesText(summary.available.length) + ' · ' + formatMoney(summary.availableValue)}</h2>
            {summary.available.length === 0 && <div class="empty">A caixinha está vazia. Toque em "Colocar peças".</div>}
            {summary.available.map((item) => (
              <PieceRow key={item.code} piece={item} onOpen={() => navigate('/peca/' + item.code)}>
                <button class="small-button" onClick={() => takeOut([data.piecesByCode.get(item.code)].filter(Boolean))}>Tirar</button>
              </PieceRow>
            ))}
          </section>
          <div class="mobile-only">{renderAccess()}</div>
          <div class="mobile-only">{renderClose()}</div>
        </div>
        <div class="split-side">
          <BoxMoney summary={summary} soldLabel="Ela já marcou como vendido" commissionLabel={'Comissão dela (' + rate + '%)'} paidLabel="Já mandou" owedLabel="Falta receber, por enquanto" />
          <p class="hint">O valor final sai no acerto, quando você confere a caixinha.</p>
          <div class="field-row">
            <button class="button outline" onClick={() => navigate('/revendedora/' + id + '/colocar')}><Icon name="plus" />Colocar peças</button>
            <button class="button outline" onClick={() => setRemoving(true)} disabled={summary.available.length === 0}><Icon name="minus" />Tirar peças</button>
          </div>
          <button class="button primary" onClick={() => navigate('/revendedora/' + id + '/acerto')} disabled={items.length === 0}>Fazer acerto</button>
          <div class="desktop-only">{renderAccess()}</div>
          <div class="desktop-only">{renderClose()}</div>
        </div>
      </div>
      {removing && (
        <ScannerOverlay title={'Tirar da caixinha da ' + name} onCode={takeScanned} onClose={() => setRemoving(false)} continuous />
      )}
    </main>
  );
}
