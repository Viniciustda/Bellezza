/**
 * @file catalog-page.jsx
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Public catalog, open without sign in: the customer sees the available pieces, picks the ones
 * she wants and sends the list to the seller on WhatsApp.
 */

import { useEffect, useMemo, useState } from 'preact/hooks';
import { ChipGroup } from '../components/chip-group.jsx';
import { Header } from '../components/header.jsx';
import { Icon } from '../components/icon.jsx';
import { PhotoGallery } from '../components/photo-gallery.jsx';
import { PieceThumb } from '../components/piece-thumb.jsx';
import { MATERIALS, PIECE_TYPES, sizeText } from '../data/catalog.js';
import { catalogItemsPath, saleLink } from '../data/public-catalog.js';
import { whatsappLink } from '../services/share.js';
import { formatMoney, piecesText } from '../services/format.js';

// Convention: photo height of each card, close to a square on a phone with two columns.
const CARD_PHOTO_HEIGHT = 150;
// Convention: photo height in the piece panel.
const SHEET_PHOTO_HEIGHT = 320;
// The type filter shows only with "Todas" and at least two types.
const MIN_TYPE_OPTIONS = 2;

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Writes the name of a piece with its size.
 *
 * @param item - catalog item
 * @return name text
 */
function itemTitle(item) {
  return item.name + (sizeText(item) ? ' · ' + sizeText(item) : '');
}

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Builds the WhatsApp message with the pieces the customer picked.
 *
 * @param items - picked catalog items
 * @return message text
 */
function listMessage(items) {
  const total = items.reduce((sum, item) => sum + item.price, 0);
  const lines = items.map((item) => '• ' + itemTitle(item) + ' (' + item.code + '): ' + formatMoney(item.price));
  return 'Olá! Escolhi estas peças no catálogo da Bellezza:\n\n' + lines.join('\n')
    + '\n\nTotal: ' + formatMoney(total)
    + '\n\nPeças no app: ' + saleLink(items.map((item) => item.code));
}

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Draws the panel of one piece with the large photos.
 *
 * @param storage - storage object
 * @param item - catalog item
 * @param picked - true when the piece is on the list
 * @param onToggle - called to put the piece on the list or take it out
 * @param onClose - called to close the panel
 * @return panel element
 */
function ItemSheet({ storage, item, picked, onToggle, onClose }) {
  const material = MATERIALS[item.material];
  return (
    <div class="overlay" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div class="sheet" role="dialog" aria-modal="true" aria-label={item.name}>
        <div class="sheet-handle" />
        <PhotoGallery storage={storage} piece={item} height={SHEET_PHOTO_HEIGHT} />
        <h2>{itemTitle(item)}</h2>
        <span class="muted">{item.type + (material ? ' · ' + material.label : '')}</span>
        <span class="code">{item.code}</span>
        <span class="sheet-total">{formatMoney(item.price)}</span>
        <button class={picked ? 'button outline large' : 'button primary large'} onClick={onToggle}>
          {picked ? 'Tirar da minha lista' : 'Quero esta'}
        </button>
        <button class="link-button" onClick={onClose}>Voltar ao catálogo</button>
      </div>
    </div>
  );
}

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Draws the public catalog.
 *
 * @param storage - storage object, or null while it opens
 * @param token - catalog token from the link
 * @return page element
 */
export function CatalogPage({ storage, token }) {
  const [catalog, setCatalog] = useState(undefined);
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);
  const [type, setType] = useState('all');
  const [codes, setCodes] = useState([]);
  const [open, setOpen] = useState(null);

  useEffect(() => {
    if (!storage) return undefined;
    const stops = [
      storage.subscribeOne('catalogs', token, setCatalog, () => setFailed(true)),
      storage.subscribe(catalogItemsPath(token), (list) => setItems(list.sort((a, b) => b.code.localeCompare(a.code, undefined, { numeric: true }))), null, () => setFailed(true))
    ];
    return () => stops.forEach((stop) => stop());
  }, [storage, token]);

  const available = catalog && !catalog.closed ? items || [] : [];
  const typeOptions = useMemo(() => [
    { value: 'all', label: 'Todas' },
    ...PIECE_TYPES.filter((name) => available.some((item) => item.type === name)).map((name) => ({ value: name, label: name }))
  ], [available]);
  const activeType = typeOptions.some((option) => option.value === type) ? type : 'all';
  const visible = available.filter((item) => activeType === 'all' || item.type === activeType);
  const picked = codes.map((code) => available.find((item) => item.code === code)).filter(Boolean);
  const total = picked.reduce((sum, item) => sum + item.price, 0);
  const openItem = open ? available.find((item) => item.code === open) : null;

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Puts a piece on the list or takes it out.
   *
   * @param code - code of the piece
   */
  function toggle(code) {
    setCodes((current) => (current.includes(code) ? current.filter((other) => other !== code) : [...current, code]));
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Opens WhatsApp with the list ready to send to the seller.
   */
  function sendList() {
    window.open(whatsappLink(catalog.phone, listMessage(picked)), '_blank');
  }

  let status = null;
  if (failed) status = 'Não deu para abrir o catálogo. Confira a internet e abra o link de novo.';
  else if (catalog === null || (catalog && catalog.closed)) status = 'Este catálogo não está mais disponível.';
  else if (!catalog || items === null) status = 'Abrindo o catálogo...';
  else if (available.length === 0) status = 'Nenhuma peça disponível agora. Volte mais tarde.';

  return (
    <div class="app catalog-page">
      <Header />
      <main class="screen catalog">
        <div>
          <h1>Peças disponíveis</h1>
          {catalog && !catalog.closed && (
            <div class="muted subtitle">
              {(catalog.seller ? 'Com ' + catalog.seller + ' · ' : '') + 'toque em "Quero" e mande a sua lista pelo WhatsApp'}
            </div>
          )}
        </div>
        {status && <div class="empty">{status}</div>}
        {typeOptions.length > MIN_TYPE_OPTIONS && <ChipGroup options={typeOptions} value={activeType} onChange={setType} scroll label="Tipo" />}
        <div class="grid">
          {visible.map((item) => {
            const on = codes.includes(item.code);
            return (
              <div key={item.code} class={on ? 'card piece-card selected' : 'card piece-card'}>
                <button class="catalog-photo" onClick={() => setOpen(item.code)} aria-label={'Ver ' + item.name}>
                  <PieceThumb piece={item} size="wide" height={CARD_PHOTO_HEIGHT} />
                </button>
                <span class="piece-name">{itemTitle(item)}</span>
                <span class="piece-price">{formatMoney(item.price)}</span>
                <button class={on ? 'want-button on' : 'want-button'} onClick={() => toggle(item.code)} aria-pressed={on}>
                  {on ? <><Icon name="check" size={18} />Na lista</> : 'Quero'}
                </button>
              </div>
            );
          })}
        </div>
      </main>
      {picked.length > 0 && !openItem && (
        <div class="floating selection-bar catalog-bar">
          <span class="selection-text">{piecesText(picked.length) + ' · ' + formatMoney(total)}</span>
          <button class="selection-action" onClick={sendList}><Icon name="whatsapp" size={18} />Enviar lista</button>
        </div>
      )}
      {openItem && (
        <ItemSheet storage={storage} item={openItem} picked={codes.includes(openItem.code)}
          onToggle={() => toggle(openItem.code)} onClose={() => setOpen(null)} />
      )}
    </div>
  );
}
