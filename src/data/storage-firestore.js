/**
 * @file storage-firestore.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Cloud storage on Firebase: Google sign in and Firestore with offline cache.
 *
 * Writes are kept on the device while offline and sent when the internet comes back.
 */

import { initializeApp } from 'firebase/app';
import {
  getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut
} from 'firebase/auth';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  collection, doc, getDoc, onSnapshot, query, where, writeBatch, runTransaction, setDoc,
  terminate, clearIndexedDbPersistence
} from 'firebase/firestore';
import { createCodeReservation } from './code-reservation.js';

const OWNER_CACHE_KEY = 'bellezza-owner-uid';
// Firestore accepts up to 500 writes in one batch.
const MAX_BATCH_WRITES = 500;
// Convention: time to wait for the cloud before using the numbers already on the device.
const RESERVE_TIMEOUT_MS = 6000;

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Creates the Firestore storage.
 *
 * @param config - Firebase web configuration
 * @return storage object
 */
export function createFirestoreStorage(config) {
  const app = initializeApp(config);
  const auth = getAuth(app);
  const firestore = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
  });
  const ownerRef = doc(firestore, 'meta', 'owner');
  const counterRef = doc(firestore, 'meta', 'counters');

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Reserves numbers in the cloud counter.
   *
   * @param count - amount of numbers
   * @return promise with the first reserved number
   */
  async function reserveInCloud(count) {
    const transaction = runTransaction(firestore, async (tx) => {
      const snapshot = await tx.get(counterRef);
      const first = snapshot.exists() ? snapshot.data().nextNumber : 1;
      tx.set(counterRef, { nextNumber: first + count });
      return first;
    });
    const timeout = new Promise((resolve, reject) => {
      setTimeout(() => reject(new Error('timeout')), RESERVE_TIMEOUT_MS);
    });
    return Promise.race([transaction, timeout]);
  }

  const reservation = createCodeReservation(config.projectId, reserveInCloud);

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Finds the access level of a signed in user.
   *
   * @param user - Firebase user
   * @return promise with owner, unclaimed or denied
   */
  async function readAccess(user) {
    const snapshot = await getDoc(ownerRef);
    if (!snapshot.exists()) return 'unclaimed';
    if (snapshot.data().uid !== user.uid) return 'denied';
    localStorage.setItem(OWNER_CACHE_KEY, user.uid);
    return 'owner';
  }

  return {
    mode: 'cloud',
    projectId: config.projectId,

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Watches a collection and calls back with all its documents on every change.
     *
     * @param name - collection name
     * @param callback - receives the list of documents
     * @param filter - optional object with field and minimum, or null
     * @param onError - called when the cloud stops sending updates
     * @return function that stops watching
     */
    subscribe(name, callback, filter, onError) {
      const reference = filter
        ? query(collection(firestore, name), where(filter.field, '>=', filter.minimum))
        : collection(firestore, name);
      return onSnapshot(reference, (snapshot) => {
        callback(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
      }, onError);
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Reads one document, from the cloud or from the offline cache.
     *
     * @param name - collection name
     * @param id - document id
     * @return promise with the document data, or null
     */
    async getOne(name, id) {
      const snapshot = await getDoc(doc(firestore, name, id));
      return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Creates a new document id without going to the cloud.
     *
     * @return id
     */
    newId() {
      return doc(collection(firestore, 'ids')).id;
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Applies a group of writes, split in batches that Firestore accepts.
     *
     * The local cache changes at once. The promise only resolves when the cloud confirms,
     * so the screens must not wait for it.
     *
     * @param writes - list of objects with type (set or update), collection, id and data
     * @return promise that resolves when the cloud confirms every write
     */
    commit(writes) {
      const commits = [];
      for (let start = 0; start < writes.length; start += MAX_BATCH_WRITES) {
        const batch = writeBatch(firestore);
        for (const write of writes.slice(start, start + MAX_BATCH_WRITES)) {
          const reference = doc(firestore, write.collection, write.id);
          if (write.type === 'update') batch.update(reference, write.data);
          else batch.set(reference, write.data);
        }
        commits.push(batch.commit());
      }
      return Promise.all(commits);
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Takes sequential piece numbers from the block reserved for this device.
     *
     * @param count - amount of numbers
     * @return promise with the list of numbers
     */
    takeNumbers(count) {
      return reservation.take(count);
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Watches the signed in user and calls back with the access level.
     *
     * Access is signedOut, checking, unclaimed, owner, denied or offline.
     *
     * @param callback - receives the user and the access level
     * @return function that stops watching
     */
    watchAccess(callback) {
      return onAuthStateChanged(auth, async (firebaseUser) => {
        if (!firebaseUser) {
          callback({ user: null, access: 'signedOut' });
          return;
        }
        const user = { uid: firebaseUser.uid, name: firebaseUser.displayName || '', email: firebaseUser.email || '' };
        const cachedOwner = localStorage.getItem(OWNER_CACHE_KEY) === user.uid;
        callback({ user, access: cachedOwner ? 'owner' : 'checking' });
        try {
          const access = await readAccess(user);
          callback({ user, access });
          if (access === 'owner') reservation.topUp(1).catch(() => {});
        } catch (error) {
          if (!cachedOwner) callback({ user, access: 'offline' });
        }
      });
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Opens the Google sign in window.
     *
     * @return promise that resolves after the sign in
     */
    async signIn() {
      await signInWithPopup(auth, new GoogleAuthProvider());
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Signs out of the Google account, erases the stock kept on this device and reloads the app.
     *
     * @return promise that resolves after the sign out
     */
    async signOut() {
      localStorage.removeItem(OWNER_CACHE_KEY);
      await firebaseSignOut(auth);
      await terminate(firestore);
      await clearIndexedDbPersistence(firestore);
      window.location.reload();
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Makes the signed in user the owner of the app. The rules allow it only once.
     *
     * @param user - signed in user
     * @return promise that resolves when the cloud saves the owner
     */
    async claimOwner(user) {
      await setDoc(ownerRef, { uid: user.uid, createdAt: Date.now() });
      localStorage.setItem(OWNER_CACHE_KEY, user.uid);
    }
  };
}
