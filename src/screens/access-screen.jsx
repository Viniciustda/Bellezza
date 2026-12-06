/**
 * @file access-screen.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Screens shown before the app opens: sign in, first access, invite, no access and no internet.
 */

import { useState } from 'preact/hooks';
import { LegalLinks } from '../components/legal-links.jsx';
import { navigate } from '../services/router.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the screen for the current access level.
 *
 * @param access - signedOut, checking, unclaimed, denied or offline
 * @param user - signed in user, or null
 * @param storage - storage object
 * @param inviteToken - token of the invite link that opened the app, or null
 * @param onAccess - called with the new access and reseller id after the owner claim or the invite
 * @return access screen element
 */
export function AccessScreen({ access, user, storage, inviteToken, onAccess }) {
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
      onAccess({ access: 'owner', resellerId: null });
    }, 'Não deu para confirmar. Confira a internet e tente de novo.');
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Links the signed in account to the reseller of the invite.
   */
  function acceptInvite() {
    if (!navigator.onLine) {
      setError('Conecte na internet para aceitar o convite.');
      return;
    }
    run(async () => {
      const resellerId = await storage.acceptInvite(inviteToken, user);
      navigate('/', true);
      onAccess({ access: 'reseller', resellerId });
    }, 'Este convite não vale mais. Peça um link novo para a Bellezza.');
  }

  let text = '';
  let actions = null;
  if (access === 'signedOut') {
    text = inviteToken ? 'Você recebeu um convite da Bellezza. Entre com a sua conta Google para abrir a sua caixinha.' : 'Entre com a sua conta Google para abrir o estoque.';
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
  } else if (access === 'denied' && inviteToken) {
    text = 'Você recebeu um convite para revender Bellezza. A sua caixinha vai abrir na conta ' + user.email + '.';
    actions = (
      <>
        <button class="button gold" onClick={acceptInvite} disabled={busy}>Aceitar convite</button>
        <button class="button ghost" onClick={signOut} disabled={busy}>Usar outra conta</button>
        <p class="access-note">Ao aceitar, você concorda com os termos de uso e a política de privacidade.</p>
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
      <LegalLinks dark />
    </main>
  );
}
