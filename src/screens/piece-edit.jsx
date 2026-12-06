/**
 * @file piece-edit.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Screen to edit every field of a piece, photo included.
 */

import { useState } from 'preact/hooks';
import { useApp } from '../app-context.js';
import { ChipGroup } from '../components/chip-group.jsx';
import { PhotoPicker } from '../components/photo-picker.jsx';
import { AUDIENCES, MATERIALS, PIECE_TYPES, defaultPieceName, sizeInfo } from '../data/catalog.js';
import { usePhoto } from '../data/use-photo.js';
import { goBack } from '../services/router.js';
import { moneyInputText, parseMoney } from '../services/format.js';

const TYPE_OPTIONS = PIECE_TYPES.map((type) => ({ value: type, label: type }));
const MATERIAL_OPTIONS = Object.entries(MATERIALS).map(([key, material]) => ({ value: key, label: material.label, dot: material.dot }));
const AUDIENCE_OPTIONS = AUDIENCES.map((audience) => ({ value: audience, label: audience }));

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the edit screen of a piece.
 *
 * @param code - code of the piece
 * @return screen element
 */
export function PieceEdit({ code }) {
  const { data } = useApp();
  const piece = data.piecesByCode.get(code);
  if (!piece) {
    return <main class="screen no-nav"><h1>{data.loaded ? 'Peça não encontrada' : 'Abrindo...'}</h1></main>;
  }
  return <EditForm piece={piece} />;
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the form, filled with the current data of the piece.
 *
 * @param piece - piece being edited
 * @return screen element
 */
function EditForm({ piece }) {
  const { inventory, storage, showMessage } = useApp();
  const currentImage = usePhoto(storage, piece.photoId);
  const [form, setForm] = useState(() => ({
    name: piece.name, price: moneyInputText(piece.price), cost: moneyInputText(piece.cost),
    type: piece.type, material: piece.material, size: piece.size, audience: piece.audience
  }));
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState('');

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Gives a function that stores a chosen value in a field of the form.
   *
   * @param field - name of the field
   * @return function that receives the value
   */
  function set(field) {
    return (value) => setForm({ ...form, [field]: value });
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Gives a function that stores the text of an input in a field of the form.
   *
   * @param field - name of the field
   * @return function that receives the input event
   */
  function setFromInput(field) {
    return (event) => setForm({ ...form, [field]: event.target.value });
  }
  const size = sizeInfo(form.type);

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Checks the fields and saves only what changed.
   */
  function save() {
    const price = parseMoney(form.price);
    const cost = form.cost.trim() ? parseMoney(form.cost) : 0;
    if (!(price > 0)) {
      setError('Digite o preço de venda.');
      return;
    }
    if (!(cost >= 0)) {
      setError('Digite o custo.');
      return;
    }
    // A name never changed by the user follows the new type and material.
    const usesDefaultName = form.name.trim() === defaultPieceName(piece.type, piece.material);
    const name = usesDefaultName ? defaultPieceName(form.type, form.material) : form.name.trim() || piece.name;
    const next = { ...form, name, size: form.size.trim(), price, cost };
    const changes = {};
    for (const field of Object.keys(next)) {
      if (next[field] !== piece[field]) changes[field] = next[field];
    }
    if (Object.keys(changes).length > 0 || photo) {
      inventory.updatePiece(piece, changes, photo);
      showMessage('Peça ' + piece.code + ' salva.');
    }
    goBack();
  }

  return (
    <main class="screen no-nav narrow">
      <div>
        <span class="code large">Código {piece.code}</span>
        <h1 style={{ marginTop: '10px', fontSize: '24px' }}>Editar peça</h1>
      </div>
      <PhotoPicker image={photo ? photo.full : currentImage || piece.thumb} onPhoto={setPhoto} height={160} emptyText="Tirar foto" />
      <label class="field"><span class="label">Nome</span><input class="input" value={form.name} onInput={setFromInput('name')} /></label>
      <div class="field-row">
        <label class="field"><span class="label">Preço de venda (R$)</span><input class="input highlight" value={form.price} onInput={setFromInput('price')} inputMode="decimal" /></label>
        <label class="field"><span class="label">Custo (R$)</span><input class="input" value={form.cost} onInput={setFromInput('cost')} inputMode="decimal" /></label>
      </div>
      <div class="field"><span class="label">Tipo</span><ChipGroup options={TYPE_OPTIONS} value={form.type} onChange={set('type')} label="Tipo" /></div>
      <label class="field"><span class="label">{size.label}</span><input class="input" value={form.size} onInput={setFromInput('size')} placeholder={size.placeholder} /></label>
      <div class="field"><span class="label">Material</span><ChipGroup options={MATERIAL_OPTIONS} value={form.material} onChange={set('material')} label="Material" /></div>
      <div class="field"><span class="label">Para quem</span><ChipGroup options={AUDIENCE_OPTIONS} value={form.audience} onChange={set('audience')} label="Para quem" /></div>
      {error && <p role="alert" style={{ color: 'var(--danger)', fontWeight: 600 }}>{error}</p>}
      <button class="button primary large" onClick={save}>Salvar</button>
      <button class="button quiet" onClick={goBack}>Cancelar</button>
    </main>
  );
}
