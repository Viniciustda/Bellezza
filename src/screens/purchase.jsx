/**
 * @file purchase.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Purchase screen: choose the supplier, add the pieces that arrived and create their codes.
 */

import { useState } from 'preact/hooks';
import { useApp } from '../app-context.js';
import { ChipGroup } from '../components/chip-group.jsx';
import { Icon } from '../components/icon.jsx';
import { NameSheet } from '../components/name-sheet.jsx';
import { PhotosField } from '../components/photos-field.jsx';
import { PieceThumb } from '../components/piece-thumb.jsx';
import { MATERIALS, PIECE_TYPES, defaultPieceName, sizeInfo, sizeText } from '../data/catalog.js';
import { navigate } from '../services/router.js';
import { formatMoney, moneyInputText, parseMoney } from '../services/format.js';

const TYPE_OPTIONS = PIECE_TYPES.map((type) => ({ value: type, label: type }));
const MATERIAL_OPTIONS = Object.entries(MATERIALS).map(([key, material]) => ({ value: key, label: material.label, dot: material.dot }));
// Price suggestion shown as a help: the cost times three, the markup used by the owner.
const SUGGESTED_MARKUP = 3;
// Convention: units of one item, far below the 500 writes of one Firestore batch.
const MAX_QUANTITY = 99;
const EMPTY_ITEM = { type: PIECE_TYPES[0], material: 'ouro', size: '', cost: '', price: '', quantity: 1, photos: [] };

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the purchase screen.
 *
 * @return screen element
 */
export function Purchase() {
  const { data, inventory, showMessage } = useApp();
  const [supplierId, setSupplierId] = useState(null);
  const [item, setItem] = useState(EMPTY_ITEM);
  const [items, setItems] = useState([]);
  const [askSupplier, setAskSupplier] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const supplierOptions = data.suppliers.map((supplier) => ({ value: supplier.id, label: supplier.name }));
  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Gives a function that stores a chosen value in a field of the item form.
   *
   * @param field - name of the field
   * @return function that receives the value
   */
  function set(field) {
    return (value) => setItem({ ...item, [field]: value });
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Gives a function that stores the text of an input in a field of the item form.
   *
   * @param field - name of the field
   * @return function that receives the input event
   */
  function setFromInput(field) {
    return (event) => setItem({ ...item, [field]: event.target.value });
  }
  const size = sizeInfo(item.type);
  const cost = parseMoney(item.cost);
  const suggestion = cost > 0 ? Math.round(cost * SUGGESTED_MARKUP) : 0;
  const unitCount = items.reduce((sum, entry) => sum + entry.quantity, 0);
  const totalCost = items.reduce((sum, entry) => sum + entry.cost * entry.quantity, 0);

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Registers a new supplier and selects it.
   *
   * @param name - supplier name
   */
  function addSupplier(name) {
    const supplier = inventory.addSupplier(name);
    setSupplierId(supplier.id);
    setAskSupplier(false);
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Checks the item form and adds it to the purchase.
   */
  function addItem() {
    const price = parseMoney(item.price);
    if (!(cost >= 0)) {
      setError('Digite quanto pagou em cada peça.');
      return;
    }
    if (!(price > 0)) {
      setError('Digite por quanto vai vender.');
      return;
    }
    setError('');
    setItems([...items, { ...item, size: item.size.trim(), cost, price, photos: item.photos.map((entry) => entry.photo) }]);
    setItem({ ...EMPTY_ITEM, type: item.type, material: item.material });
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Saves the purchase, creates the codes and opens the labels.
   */
  async function finish() {
    const supplier = data.suppliers.find((entry) => entry.id === supplierId);
    if (!supplier) {
      setError('Escolha de quem comprou.');
      window.scrollTo(0, 0);
      return;
    }
    setSaving(true);
    try {
      const result = await inventory.registerPurchase(supplier, items);
      showMessage(result.codes.length === 1 ? '1 peça cadastrada.' : result.codes.length + ' peças cadastradas.');
      navigate('/etiquetas?compra=' + result.purchaseId, true);
    } catch (problem) {
      setError(problem.message);
      setSaving(false);
    }
  }

  return (
    <main class="screen no-nav">
      <h1>Nova compra</h1>
      <div class="split">
        <div class="split-main">
          <div class="field">
            <span class="label">De quem comprou</span>
            <ChipGroup options={supplierOptions} value={supplierId} onChange={setSupplierId} label="Fornecedor">
              <button type="button" class="chip dashed" onClick={() => setAskSupplier(true)}>+ Novo</button>
            </ChipGroup>
          </div>
          <section class="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h2>Adicionar peça</h2>
            <PhotosField entries={item.photos} onChange={(update) => setItem((current) => ({ ...current, photos: update(current.photos) }))} height={130} emptyText="Tirar foto da peça" />
            <div class="field"><span class="label">Tipo</span><ChipGroup options={TYPE_OPTIONS} value={item.type} onChange={set('type')} label="Tipo" /></div>
            <div class="field"><span class="label">Material</span><ChipGroup options={MATERIAL_OPTIONS} value={item.material} onChange={set('material')} label="Material" /></div>
            <label class="field"><span class="label">{size.label}</span><input class="input" value={item.size} onInput={setFromInput('size')} placeholder={size.placeholder} /></label>
            <div class="field-row">
              <label class="field"><span class="label">Paguei cada (R$)</span><input class="input" value={item.cost} onInput={setFromInput('cost')} inputMode="decimal" /></label>
              <label class="field"><span class="label">Vou vender por (R$)</span><input class="input highlight" value={item.price} onInput={setFromInput('price')} inputMode="decimal" placeholder={suggestion ? moneyInputText(suggestion) : ''} /></label>
            </div>
            {suggestion > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginTop: '-4px' }}>
                <span class="row-detail">Sugestão: {formatMoney(suggestion)} ({SUGGESTED_MARKUP} vezes o custo)</span>
                <button type="button" class="link-button" style={{ fontSize: '14px', padding: 0 }} onClick={() => setItem({ ...item, price: moneyInputText(suggestion) })}>Usar sugestão</button>
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span class="label">Quantidade</span>
              <div class="stepper">
                <button type="button" onClick={() => setItem({ ...item, quantity: Math.max(1, item.quantity - 1) })} aria-label="Diminuir">−</button>
                <span aria-live="polite">{item.quantity}</span>
                <button type="button" onClick={() => setItem({ ...item, quantity: Math.min(MAX_QUANTITY, item.quantity + 1) })} aria-label="Aumentar">+</button>
              </div>
            </div>
            {error && <p role="alert" style={{ color: 'var(--danger)', fontWeight: 600 }}>{error}</p>}
            <button type="button" class="button outline" onClick={addItem}>Adicionar à compra</button>
          </section>
        </div>
        <div class={items.length > 0 ? 'split-side' : 'split-side empty-side'}>
          <h2 class="desktop-only">Peças desta compra</h2>
          {items.length === 0 && <p class="muted desktop-only">Nenhuma peça adicionada ainda.</p>}
          {items.map((entry, index) => (
            <div key={index} class="card row">
              <PieceThumb piece={{ ...entry, thumb: entry.photos.length > 0 ? entry.photos[0].thumb : null }} size={52} />
              <div class="row-main">
                <span class="row-title">{defaultPieceName(entry.type, entry.material) + (entry.size ? ' · ' + sizeText(entry) : '')}</span>
                <span class="row-detail">{entry.quantity + ' × ' + formatMoney(entry.cost) + ' · vende por ' + formatMoney(entry.price)}</span>
              </div>
              <span class="row-value" style={{ fontSize: '16px' }}>{formatMoney(entry.cost * entry.quantity)}</span>
              <button class="round-button light" onClick={() => setItems(items.filter((other, position) => position !== index))} aria-label="Tirar da compra">
                <Icon name="close" />
              </button>
            </div>
          ))}
          {items.length > 0 && (
            <>
              <div class="card total">
                <span style={{ fontSize: '16px', fontWeight: 600 }}>{unitCount === 1 ? '1 peça' : unitCount + ' peças'}</span>
                <span class="total-value" style={{ fontSize: '24px' }}>{formatMoney(totalCost)}</span>
              </div>
              <button class="button primary large" onClick={finish} disabled={saving}><Icon name="print" />Concluir e fazer etiquetas</button>
            </>
          )}
        </div>
      </div>
      {askSupplier && <NameSheet title="Novo fornecedor" placeholder="Ex.: Fábrica Limeira" onSave={addSupplier} onCancel={() => setAskSupplier(false)} />}
    </main>
  );
}
