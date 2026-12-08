/**
 * @file catalog-share-sheet.jsx
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Panel where the owner or a reseller confirms her WhatsApp and sends the catalog link.
 */

import { useState } from 'preact/hooks';
import { Icon } from './icon.jsx';
import { PHONE_MAX_LENGTH } from '../data/catalog.js';
import { copyText, whatsappLink } from '../services/share.js';
import { piecesText } from '../services/format.js';

// Brazilian numbers have at least 10 digits with the area code.
const MIN_PHONE_DIGITS = 10;

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Draws the share panel.
 *
 * @param count - number of pieces the customers will see
 * @param phone - WhatsApp saved before, may be empty
 * @param onPublish - called with the WhatsApp, returns the catalog link
 * @param onCopied - called with the text of the message to show after copying
 * @param onClose - called to close the panel
 * @return panel element
 */
export function CatalogShareSheet({ count, phone, onPublish, onCopied, onClose }) {
  const [number, setNumber] = useState(phone || '');
  const valid = number.replace(/\D/g, '').length >= MIN_PHONE_DIGITS;

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Sends the catalog link on WhatsApp, where the seller picks the contact.
   */
  function sendOnWhatsapp() {
    const link = onPublish(number.trim());
    window.open(whatsappLink('', 'Veja as peças da Bellezza Semi Joias que tenho agora. Escolha as que você gostou e me mande a lista: ' + link), '_blank');
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Copies the catalog link, to paste in any app.
   */
  async function copyLink() {
    const copied = await copyText(onPublish(number.trim()));
    onCopied(copied ? 'Link do catálogo copiado.' : 'Não deu para copiar o link.');
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Opens the catalog the way the customer sees it.
   */
  function preview() {
    window.open(onPublish(number.trim()), '_blank');
  }

  return (
    <div class="overlay" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Catálogo para clientes">
        <div class="sheet-handle" />
        <h2>Catálogo para clientes</h2>
        <p class="muted">
          {'A cliente vê ' + piecesText(count) + ' com foto e preço, marca as que quer e manda a lista para o seu WhatsApp. O catálogo muda sozinho quando as peças mudam.'}
        </p>
        <label class="field">
          <span class="label">Seu WhatsApp (recebe as listas)</span>
          <input class="input" type="tel" value={number} onInput={(event) => setNumber(event.target.value)} placeholder="Ex.: (11) 98765-4321" maxLength={PHONE_MAX_LENGTH} />
        </label>
        <button class="button primary large" onClick={sendOnWhatsapp} disabled={!valid}><Icon name="whatsapp" />Mandar pelo WhatsApp</button>
        <button class="button quiet" onClick={copyLink} disabled={!valid}><Icon name="copy" />Copiar link</button>
        <button class="link-button" onClick={preview} disabled={!valid}>Ver como a cliente vê</button>
      </div>
    </div>
  );
}
