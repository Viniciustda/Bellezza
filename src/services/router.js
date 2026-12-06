/**
 * @file router.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Screen navigation through the address hash, so the phone back button works.
 */

import { useEffect, useState } from 'preact/hooks';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Reads the current address hash, such as "#/peca/BZ-0001".
 *
 * @return object with the list of path parts and the query parameters
 */
function readRoute() {
  const [path, search] = window.location.hash.replace(/^#\/?/, '').split('?');
  return {
    parts: path ? path.split('/').map(decodeURIComponent) : [],
    params: new URLSearchParams(search || '')
  };
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Hook that gives the current route and updates it when the address changes.
 *
 * @return current route
 */
export function useRoute() {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Reads the new route and scrolls to the top.
     */
    function update() {
      setRoute(readRoute());
      window.scrollTo(0, 0);
    }

    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  return route;
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Opens a screen.
 *
 * @param path - screen path, such as "/pecas"
 * @param replace - true to replace the current screen in the history
 */
export function navigate(path, replace) {
  const hash = '#' + path;
  if (replace) window.location.replace(hash);
  else window.location.hash = hash;
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Goes back to the previous screen, or to the home screen when there is none.
 */
export function goBack() {
  if (window.history.length > 1) window.history.back();
  else navigate('/', true);
}
