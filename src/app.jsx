/**
 * @file app.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Root of the app: opens the storage, checks the access and opens the owner app, the reseller app,
 * the public catalog or the legal pages.
 */

import { useEffect, useState } from 'preact/hooks';
import { openStorage } from './data/storage.js';
import { OwnerApp } from './owner-app.jsx';
import { ResellerApp } from './reseller-app.jsx';
import { AccessScreen } from './screens/access-screen.jsx';
import { CatalogPage } from './screens/catalog-page.jsx';
import { LegalPage } from './screens/legal-page.jsx';
import { useRoute } from './services/router.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the app.
 *
 * @return app element
 */
export function App() {
  const [storage, setStorage] = useState(null);
  const [access, setAccess] = useState({ user: null, access: 'checking', resellerId: null });
  const route = useRoute();
  const inviteToken = route.parts[0] === 'convite' ? route.parts[1] || null : null;

  useEffect(() => {
    let stop = () => {};
    openStorage().then((opened) => {
      setStorage(opened);
      stop = opened.watchAccess(setAccess);
    });
    return () => stop();
  }, []);

  if (route.parts[0] === 'catalogo' && route.parts[1]) return <CatalogPage storage={storage} token={route.parts[1]} />;
  if (route.parts[0] === 'privacidade') return <LegalPage page="privacy" />;
  if (route.parts[0] === 'termos') return <LegalPage page="terms" />;
  if (storage && access.access === 'owner') return <OwnerApp storage={storage} user={access.user} route={route} />;
  if (storage && access.access === 'reseller') {
    return <ResellerApp key={access.resellerId} storage={storage} user={access.user} resellerId={access.resellerId} route={route} />;
  }
  return (
    <AccessScreen
      access={storage ? access.access : 'checking'}
      user={access.user}
      storage={storage}
      inviteToken={inviteToken}
      onAccess={(found) => setAccess({ user: access.user, ...found })}
    />
  );
}
