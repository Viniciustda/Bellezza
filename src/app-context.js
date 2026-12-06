/**
 * @file app-context.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Context shared by the screens: data, operations and messages.
 */

import { createContext } from 'preact';
import { useContext } from 'preact/hooks';

export const AppContext = createContext(null);

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Hook that gives the shared context.
 *
 * @return object with data, inventory, storage, user, showMessage and getPiece
 */
export function useApp() {
  return useContext(AppContext);
}
