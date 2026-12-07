/**
 * @file profile-button.jsx
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Button with the initials of the account that opens the profile screen.
 */

import { useApp } from '../app-context.js';
import { navigate } from '../services/router.js';
import { initials } from '../services/format.js';

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Draws the round button of the top bar, or the larger version of the side menu.
 *
 * @param side - true for the side menu, with the name next to the initials
 * @param active - true when the profile screen is open
 * @return button element
 */
export function ProfileButton({ side, active }) {
  const { profile } = useApp();
  const letters = initials(profile.name);

  if (!side) {
    return <button class="profile-button" onClick={() => navigate('/perfil')} aria-label="Meu perfil">{letters}</button>;
  }
  return (
    <button class={active ? 'side-menu-profile active' : 'side-menu-profile'} onClick={() => navigate('/perfil')}>
      <span class="profile-button" aria-hidden="true">{letters}</span>
      <span class="side-menu-profile-text">
        <span class="side-menu-profile-name">{profile.name || 'Meu perfil'}</span>
        <span class="label">Meu perfil</span>
      </span>
    </button>
  );
}
