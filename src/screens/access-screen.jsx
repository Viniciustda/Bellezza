/**
 * @file access-screen.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Screens shown before the app opens: sign in, first access, no access and no internet.
 */

import { useState } from 'preact/hooks';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the screen for the current access level.
 *
 * @param access - signedOut, checking, unclaimed, denied or offline
 * @param user - signed in user, or null
 * @param storage - storage object
 * @param onClaimed - called after the user becomes the owner
 * @return access screen element
 */
export function AccessScreen({ access, user, storage, onClaimed }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Runs an action, keeping the buttons disabled and showing an error when it fails.
   *
   * @param action - async function to run
   * @param failure - message shown when the action fails
   */
  async function run(action, failure) {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (problem) {
      setError(failure);
    }
    setBusy(false);
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Opens the Google sign in.
   */
  function signIn() {
    run(() => storage.signIn(), 'Não deu para entrar. Confira a internet e tente de novo.');
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Signs out so another account can be used.
   */
  function signOut() {
    run(() => storage.signOut(), 'Não deu para sair agora.');
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Makes the signed in account the owner of the app.
   */
  function claim() {
    run(async () => {
      await storage.claimOwner(user);
      onClaimed();
    }, 'Não deu para confirmar. Confira a internet e tente de novo.');
  }

  let text = '';
  let actions = null;
  if (access === 'signedOut') {
    text = 'Entre com a sua conta Google para abrir o estoque.';
    actions = <button class="button gold" onClick={signIn} disabled={busy}>Entrar com Google</button>;
  } else if (access === 'checking') {
    text = 'Abrindo...';
  } else if (access === 'unclaimed') {
    text = 'Primeiro acesso. A conta ' + user.email + ' vai ser a dona do app e a única que vê tudo. Só confirme se esta for a conta da dona.';
    actions = (
      <>
        <button class="button gold" onClick={claim} disabled={busy}>Sim, esta é a conta da dona</button>
        <button class="button ghost" onClick={signOut} disabled={busy}>Usar outra conta</button>
      </>
    );
  } else if (access === 'denied') {
    text = 'A conta ' + user.email + ' não tem acesso a este estoque.';
    actions = <button class="button ghost" onClick={signOut} disabled={busy}>Usar outra conta</button>;
  } else if (access === 'offline') {
    text = 'Sem internet. Na primeira vez o app precisa de internet para abrir.';
    actions = <button class="button ghost" onClick={() => window.location.reload()}>Tentar de novo</button>;
  }

  return (
    <main class="access">
      <div class="logo">
        <span class="logo-name">Bellezza</span>
        <span class="logo-tagline">Semi joias</span>
      </div>
      <p class="access-text">{text}</p>
      {actions}
      {error && <p class="access-text" role="alert">{error}</p>}
    </main>
  );
}
