/**
 * @file reseller-edit.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Form to register a new reseller or change the data of one.
 */

import { useState } from 'preact/hooks';
import { useApp } from '../app-context.js';
import { NAME_MAX_LENGTH, PHONE_MAX_LENGTH } from '../data/catalog.js';
import { goBack, navigate } from '../services/router.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the reseller form once the reseller to change is loaded.
 *
 * @param id - id of the reseller to change, or undefined for a new one
 * @return screen element
 */
export function ResellerEdit({ id }) {
  const { data } = useApp();
  const current = id ? data.resellersById.get(id) : null;
  if (id && !current) {
    return <main class="screen"><h1>{data.loaded ? 'Revendedora não encontrada' : 'Abrindo...'}</h1></main>;
  }
  return <ResellerForm key={id || 'new'} current={current} />;
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the form, filled with the data of the reseller when there is one.
 *
 * @param current - reseller to change, or null for a new one
 * @return screen element
 */
function ResellerForm({ current }) {
  const { resellers, showMessage } = useApp();
  const [name, setName] = useState(current ? current.name : '');
  const [city, setCity] = useState(current ? current.city || '' : '');
  const [phone, setPhone] = useState(current ? current.phone || '' : '');

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Saves the form and opens the reseller.
   *
   * @param event - form submit event
   */
  function save(event) {
    event.preventDefault();
    if (!name.trim()) return;
    const fields = { name: name.trim(), city: city.trim(), phone: phone.trim() };
    if (current) {
      resellers.updateReseller(current, fields);
      showMessage('Dados salvos.');
      goBack();
      return;
    }
    const newId = resellers.addReseller(fields);
    showMessage(fields.name + ' foi cadastrada.');
    navigate('/revendedora/' + newId, true);
  }

  return (
    <main class="screen no-nav narrow">
      <h1>{current ? 'Editar revendedora' : 'Nova revendedora'}</h1>
      <form class="card form-card" onSubmit={save}>
        <label class="field">
          <span class="label">Nome</span>
          <input class="input" value={name} onInput={(event) => setName(event.target.value)} placeholder="Ex.: Ana Souza" autoFocus={!current} maxLength={NAME_MAX_LENGTH} />
        </label>
        <label class="field">
          <span class="label">Cidade (se quiser)</span>
          <input class="input" value={city} onInput={(event) => setCity(event.target.value)} placeholder="Ex.: Campinas" maxLength={NAME_MAX_LENGTH} />
        </label>
        <label class="field">
          <span class="label">WhatsApp (com DDD)</span>
          <input class="input" value={phone} onInput={(event) => setPhone(event.target.value)} placeholder="Ex.: (19) 99999-9999" inputMode="tel" maxLength={PHONE_MAX_LENGTH} />
        </label>
        <button class="button primary large" type="submit" disabled={!name.trim()}>Salvar</button>
      </form>
    </main>
  );
}
