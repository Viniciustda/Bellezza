/**
 * @file legal-page.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Page with the privacy policy or the terms of use, open to anyone, signed in or not.
 */

import { Icon } from '../components/icon.jsx';
import { PRIVACY_POLICY, TERMS_OF_USE } from '../data/legal-texts.js';
import { LEGAL } from '../config/legal-config.js';
import { goBack } from '../services/router.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the legal page.
 *
 * @param page - privacy or terms
 * @return page element
 */
export function LegalPage({ page }) {
  const text = page === 'terms' ? TERMS_OF_USE : PRIVACY_POLICY;
  return (
    <div class="legal">
      <header class="header">
        <div class="header-left">
          <button class="round-button" onClick={goBack} aria-label="Voltar"><Icon name="back" /></button>
          <div class="logo">
            <span class="logo-name">Bellezza</span>
            <span class="logo-tagline">Semi joias</span>
          </div>
        </div>
      </header>
      <main class="legal-text">
        <h1>{text.title}</h1>
        {text.sections.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            {section.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </section>
        ))}
        <p class="muted">{'© ' + LEGAL.copyrightYear + ' ' + LEGAL.author + '. Todos os direitos reservados.'}</p>
        <a class="legal-switch" href={page === 'terms' ? '#/privacidade' : '#/termos'}>
          {page === 'terms' ? 'Ler a política de privacidade' : 'Ler os termos de uso'}
        </a>
      </main>
    </div>
  );
}
