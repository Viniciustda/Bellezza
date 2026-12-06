/**
 * @file code-entry.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Field to type a piece code, with an OK button and a line for the answer.
 */

import { useState } from 'preact/hooks';
import { parseCode } from '../data/codes.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the code field.
 *
 * @param onCode - called with the typed code in the standard form. It may return a text shown under the field
 * @param placeholder - example shown inside the field
 * @param dark - true for the black side menu
 * @return form element
 */
export function CodeEntry({ onCode, placeholder, dark }) {
  const [typed, setTyped] = useState('');
  const [feedback, setFeedback] = useState('');

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Hands the typed code to the screen and shows its answer.
   *
   * @param event - form submit event
   */
  function submit(event) {
    event.preventDefault();
    const code = parseCode(typed);
    if (!code) {
      setFeedback('Código inválido. Digite só o número da etiqueta.');
      return;
    }
    setTyped('');
    setFeedback(onCode(code) || '');
  }

  return (
    <form class={dark ? 'code-entry dark' : 'code-entry'} onSubmit={submit}>
      <div class="code-entry-row">
        <input class="input" value={typed} onInput={(event) => setTyped(event.target.value)} placeholder={placeholder} aria-label="Código da peça" inputMode="numeric" />
        <button class="code-entry-ok" type="submit">OK</button>
      </div>
      {feedback && <span class="code-entry-feedback" role="status">{feedback}</span>}
    </form>
  );
}
