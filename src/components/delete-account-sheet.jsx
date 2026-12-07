/**
 * @file delete-account-sheet.jsx
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Panel that explains what deleting the account erases and asks to confirm.
 */

import { useState } from 'preact/hooks';

// Word the owner types to confirm, because her delete erases the whole store.
const CONFIRM_WORD = 'APAGAR';

// Text and button of each kind of account.
const KINDS = {
  owner: {
    text: 'Isso apaga para sempre todas as peças, compras, vendas, revendedoras e caixinhas da Bellezza, e as revendedoras perdem o acesso. Depois disso, a primeira conta que entrar no app vira a dona. Não tem como desfazer.',
    button: 'Apagar tudo'
  },
  reseller: {
    text: 'Você perde o acesso à sua caixinha. As peças, as vendas e os acertos continuam registrados com a Bellezza, porque fazem parte das contas da loja.',
    button: 'Apagar minha conta'
  },
  test: {
    text: 'Isso apaga todos os dados de teste deste aparelho.',
    button: 'Apagar dados de teste'
  }
};

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Draws the panel.
 *
 * @param kind - owner, reseller or test
 * @param busy - true while the account is being deleted
 * @param onConfirm - called when the user confirms
 * @param onCancel - called when the user gives up
 * @return panel element
 */
export function DeleteAccountSheet({ kind, busy, onConfirm, onCancel }) {
  const [typed, setTyped] = useState('');
  const { text, button } = KINDS[kind];
  const needsWord = kind === 'owner';
  const ready = !busy && (!needsWord || typed.trim().toUpperCase() === CONFIRM_WORD);

  return (
    <div class="overlay" onClick={(event) => event.target === event.currentTarget && !busy && onCancel()}>
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Apagar conta">
        <div class="sheet-handle" />
        <h2>Apagar conta</h2>
        <p class="confirm-text">{text}</p>
        {kind !== 'test' && <p class="hint">O Google vai pedir para você confirmar a conta.</p>}
        {needsWord && (
          <label class="field">
            <span class="label">{'Para confirmar, escreva ' + CONFIRM_WORD}</span>
            <input class="input" value={typed} onInput={(event) => setTyped(event.target.value)} autoComplete="off" />
          </label>
        )}
        <button class="button danger" onClick={onConfirm} disabled={!ready}>{busy ? 'Apagando...' : button}</button>
        <button class="link-button" onClick={onCancel} disabled={busy}>Cancelar</button>
      </div>
    </div>
  );
}
