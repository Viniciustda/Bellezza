/**
 * @file storage.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Chooses the storage: Firestore when the Firebase project is configured, local otherwise.
 */

import { FIREBASE_CONFIG } from '../config/firebase-config.js';
import { createLocalStorage } from './storage-local.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Creates the storage used by the whole app.
 *
 * @return promise with the storage object
 */
export async function openStorage() {
  if (!FIREBASE_CONFIG) return createLocalStorage();
  const { createFirestoreStorage } = await import('./storage-firestore.js');
  return createFirestoreStorage(FIREBASE_CONFIG);
}
