/**
 * @file name-sheet.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Panel that asks for a name, used to register a new supplier.
 */

import { useState } from 'preact/hooks';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the panel with one text field.
 *
 * @param title - panel title
 * @param placeholder - example shown inside the field
 * @param onSave - called with the typed name
 * @param onCancel - called when the user gives up
 * @return panel element
 */
export function NameSheet({ title, placeholder, onSave, onCancel }) {
  const [name, setName] = useState('');
  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Sends the typed name when it is not empty.
   *
   * @param event - form submit event
   */
  function save(event) {
    event.preventDefault();
    if (name.trim()) onSave(name.trim());
  }
  return (
    <div class="overlay" onClick={(event) => event.target === event.currentTarget && onCancel()}>
      <form class="sheet" role="dialog" aria-modal="true" aria-label={title} onSubmit={save}>
        <div class="sheet-handle" />
        <h2>{title}</h2>
        <input class="input" value={name} onInput={(event) => setName(event.target.value)} placeholder={placeholder} aria-label={title} autoFocus />
        <button class="button primary" type="submit" disabled={!name.trim()}>Salvar</button>
        <button class="link-button" type="button" onClick={onCancel}>Cancelar</button>
      </form>
    </div>
  );
}
