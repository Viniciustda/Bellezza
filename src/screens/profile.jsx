/**
 * @file profile.jsx
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Profile screen, shared by the owner and the resellers: personal data, legal pages, rights
 * notice, sign out and account deletion.
 */

import { useState } from 'preact/hooks';
import { useApp } from '../app-context.js';
import { DeleteAccountSheet } from '../components/delete-account-sheet.jsx';
import { Icon } from '../components/icon.jsx';
import { PersonalDataForm } from '../components/personal-data-form.jsx';
import { COPYRIGHT_NOTICE } from '../data/legal-texts.js';
import { initials } from '../services/format.js';

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Gives the message shown when the account could not be deleted.
 *
 * @param error - error from the storage
 * @return message text
 */
function deleteErrorText(error) {
  const code = error && error.code;
  if (code === 'auth/user-mismatch') return 'Escolha a mesma conta Google que você usa no app.';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return 'A conta não foi apagada.';
  if (code === 'auth/popup-blocked') return 'O navegador bloqueou a janela do Google. Libere as janelas deste site e tente de novo.';
  if (code === 'auth/requires-recent-login') return 'O Google pediu para confirmar a conta de novo. Toque em apagar outra vez.';
  return 'Não deu para apagar a conta. Confira a internet e tente de novo.';
}

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Draws the profile screen.
 *
 * @return screen element
 */
export function Profile() {
  const { storage, resellerId, profile, showMessage } = useApp();
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);
  const testMode = storage.mode === 'local';
  const testReseller = testMode && Boolean(resellerId);
  let deleteKind = resellerId ? 'reseller' : 'owner';
  if (testMode) deleteKind = 'test';

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Signs out once the cloud has every change, so nothing waiting to be sent is lost. In test
   * mode it goes back to the owner app.
   */
  async function signOut() {
    if (testReseller) {
      storage.viewAsReseller(null);
      return;
    }
    if (!navigator.onLine) {
      showMessage('Conecte na internet antes de sair.');
      return;
    }
    try {
      await storage.signOut();
    } catch (error) {
      showMessage('Ainda tem coisa para enviar. Conecte na internet antes de sair.');
    }
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Deletes the account after the confirmation. The app reloads when it is done.
   */
  async function deleteAccount() {
    if (!testMode && !navigator.onLine) {
      showMessage('Conecte na internet para apagar a conta.');
      return;
    }
    setBusy(true);
    try {
      await storage.deleteAccount(resellerId);
    } catch (error) {
      setBusy(false);
      showMessage(deleteErrorText(error));
    }
  }

  return (
    <main class="screen narrow">
      <div class="me">
        <span class="avatar large">{initials(profile.name)}</span>
        <div class="me-text">
          <h1>{profile.name || 'Meu perfil'}</h1>
          <span class="muted me-email">{testMode ? 'Modo de teste' : profile.email}</span>
        </div>
      </div>
      {profile.loaded && (
        <PersonalDataForm
          key={profile.name + '|' + profile.city + '|' + profile.phone}
          profile={profile}
          isReseller={Boolean(resellerId)}
          onSaved={() => showMessage('Dados salvos.')}
        />
      )}
      <section class="field">
        <h2>Sobre o app</h2>
        <div class="card menu-list">
          <a class="menu-row" href="#/privacidade">Política de privacidade<Icon name="chevron" /></a>
          <a class="menu-row" href="#/termos">Termos de uso<Icon name="chevron" /></a>
        </div>
      </section>
      <section class="field">
        <h2>Conta</h2>
        {testReseller && <button class="button quiet" onClick={signOut}>Voltar para a dona</button>}
        {!testMode && <button class="button sign-out" onClick={signOut}>Sair da conta</button>}
        {!testReseller && (
          <button class="link-button danger" onClick={() => setDeleting(true)}>{testMode ? 'Apagar dados de teste' : 'Apagar conta'}</button>
        )}
      </section>
      <p class="profile-copyright">{COPYRIGHT_NOTICE}</p>
      {deleting && (
        <DeleteAccountSheet kind={deleteKind} busy={busy} onConfirm={deleteAccount} onCancel={() => setDeleting(false)} />
      )}
    </main>
  );
}

