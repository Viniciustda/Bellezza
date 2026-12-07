/**
 * @file personal-data-form.jsx
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Form of the profile screen with the personal data of the account.
 */

import { useState } from 'preact/hooks';
import { NAME_MAX_LENGTH, PHONE_MAX_LENGTH } from '../data/catalog.js';

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Draws the form with the personal data. A reseller also has city and WhatsApp.
 *
 * @param profile - profile with name, city, phone, email and save
 * @param isReseller - true for a reseller
 * @param onSaved - called after the data is saved
 * @return form element
 */
export function PersonalDataForm({ profile, isReseller, onSaved }) {
  const [name, setName] = useState(profile.name);
  const [city, setCity] = useState(profile.city);
  const [phone, setPhone] = useState(profile.phone);
  const changed = name.trim() !== profile.name || (isReseller && (city.trim() !== profile.city || phone.trim() !== profile.phone));

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Saves the form.
   *
   * @param event - form submit event
   */
  function save(event) {
    event.preventDefault();
    if (!name.trim() || !changed) return;
    profile.save({ name: name.trim(), city: city.trim(), phone: phone.trim() });
    onSaved();
  }

  return (
    <section class="field">
      <h2>Dados pessoais</h2>
      <form class="card form-card" onSubmit={save}>
        <label class="field">
          <span class="label">Nome</span>
          <input class="input" value={name} onInput={(event) => setName(event.target.value)} maxLength={NAME_MAX_LENGTH} />
        </label>
        {isReseller && (
          <>
            <label class="field">
              <span class="label">Cidade (se quiser)</span>
              <input class="input" value={city} onInput={(event) => setCity(event.target.value)} maxLength={NAME_MAX_LENGTH} />
            </label>
            <label class="field">
              <span class="label">WhatsApp (com DDD)</span>
              <input class="input" value={phone} onInput={(event) => setPhone(event.target.value)} inputMode="tel" maxLength={PHONE_MAX_LENGTH} />
            </label>
          </>
        )}
        <p class="hint">O e-mail é o da sua conta Google e só muda por lá.</p>
        <button class="button primary" type="submit" disabled={!name.trim() || !changed}>Salvar</button>
      </form>
    </section>
  );
}
