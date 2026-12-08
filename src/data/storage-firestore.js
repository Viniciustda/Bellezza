/**
 * @file storage-firestore.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Cloud storage on Firebase: Google sign in, access levels and Firestore with offline cache.
 *
 * Writes are kept on the device while offline and sent when the internet comes back.
 */

import { initializeApp } from 'firebase/app';
import {
  getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut,
  reauthenticateWithPopup, deleteUser
} from 'firebase/auth';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  collection, doc, getDoc, getDocFromServer, getDocsFromServer, onSnapshot, query, where, limit, writeBatch,
  runTransaction, setDoc, terminate, clearIndexedDbPersistence, waitForPendingWrites
} from 'firebase/firestore';
import { createCodeReservation } from './code-reservation.js';
import { catalogItemsPath } from './public-catalog.js';

const OWNER_CACHE_KEY = 'bellezza-owner-uid';
// Every key this app keeps in the browser starts with this prefix.
const APP_KEY_PREFIX = 'bellezza-';
// Collections erased when the owner deletes her account. The meta documents go last.
const OWNER_COLLECTIONS = ['pieces', 'photos', 'suppliers', 'purchases', 'sales', 'resellers', 'boxes',
  'boxItems', 'invites', 'members', 'profiles', 'catalogKeys', 'catalogs'];
const RESELLER_CACHE_KEY = 'bellezza-reseller';
// Firestore accepts up to 500 writes in one batch.
const MAX_BATCH_WRITES = 500;
// Convention: time to wait for the cloud before using the numbers already on the device.
const RESERVE_TIMEOUT_MS = 6000;
// Convention: time to wait for the cloud during sign out and account deletion before giving up.
const CLOUD_TIMEOUT_MS = 20000;
// Convention: documents read per step of the store erase, small because photos are about 60 KB each.
const ERASE_PAGE_SIZE = 50;

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Fails a promise that the cloud does not answer in time.
 *
 * @param promise - promise to wait for
 * @param milliseconds - time limit
 * @return promise that rejects with a timeout error after the limit
 */
function withTimeout(promise, milliseconds) {
  const timeout = new Promise((resolve, reject) => {
    setTimeout(() => reject(new Error('timeout')), milliseconds);
  });
  return Promise.race([promise, timeout]);
}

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
    return withTimeout(transaction, RESERVE_TIMEOUT_MS);
  }

  const reservation = createCodeReservation(config.projectId, reserveInCloud);

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Finds the access level of a signed in user.
   *
   * @param user - Firebase user
   * @return promise with access (owner, reseller, unclaimed or denied) and resellerId
   */
  async function readAccess(user) {
    const snapshot = await getDoc(ownerRef);
    if (!snapshot.exists()) return { access: 'unclaimed', resellerId: null };
    if (snapshot.data().uid === user.uid) {
      localStorage.setItem(OWNER_CACHE_KEY, user.uid);
      return { access: 'owner', resellerId: null };
    }
    const member = await getDoc(doc(firestore, 'members', user.uid));
    if (!member.exists()) {
      localStorage.removeItem(RESELLER_CACHE_KEY);
      return { access: 'denied', resellerId: null };
    }
    const resellerId = member.data().resellerId;
    localStorage.setItem(RESELLER_CACHE_KEY, JSON.stringify({ uid: user.uid, resellerId }));
    return { access: 'reseller', resellerId };
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Reads the access saved on this device, so the app opens offline.
   *
   * @param user - signed in user
   * @return object with access and resellerId, or null when nothing is saved for this user
   */
  function cachedAccess(user) {
    if (localStorage.getItem(OWNER_CACHE_KEY) === user.uid) return { access: 'owner', resellerId: null };
    try {
      const saved = JSON.parse(localStorage.getItem(RESELLER_CACHE_KEY));
      if (saved && saved.uid === user.uid) return { access: 'reseller', resellerId: saved.resellerId };
    } catch (error) {
      localStorage.removeItem(RESELLER_CACHE_KEY);
    }
    return null;
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Deletes documents in one batch and waits for the cloud.
   *
   * @param references - up to MAX_BATCH_WRITES document references
   * @return promise that resolves when the cloud confirms, or rejects after the time limit
   */
  function deleteBatch(references) {
    const batch = writeBatch(firestore);
    references.forEach((reference) => batch.delete(reference));
    return withTimeout(batch.commit(), CLOUD_TIMEOUT_MS);
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Erases every document of the store, a few at a time, with the owner document last.
   *
   * Each step deletes what it read, so a new try continues where the last one stopped.
   *
   * @return promise that resolves when the cloud confirms
   */
  async function eraseStore() {
    for (const name of OWNER_COLLECTIONS) await eraseCollection(name);
    await deleteBatch([counterRef]);
    await deleteBatch([ownerRef]);
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Erases every document of a collection, a few at a time. A catalog loses its pieces first.
   *
   * @param path - collection path
   * @return promise that resolves when the cloud confirms
   */
  async function eraseCollection(path) {
    for (;;) {
      const page = await withTimeout(getDocsFromServer(query(collection(firestore, path), limit(ERASE_PAGE_SIZE))), CLOUD_TIMEOUT_MS);
      if (page.empty) return;
      if (path === 'catalogs') {
        for (const item of page.docs) await eraseCollection(catalogItemsPath(item.id));
      }
      await deleteBatch(page.docs.map((item) => item.ref));
    }
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Closes the catalog of a reseller who deletes her account and erases its pieces, so nothing of
   * hers stays on the link.
   *
   * @param resellerId - id of the reseller
   * @return promise that resolves when the cloud confirms
   */
  async function closeResellerCatalog(resellerId) {
    const keyRef = doc(firestore, 'catalogKeys', resellerId);
    const saved = await withTimeout(getDocFromServer(keyRef), CLOUD_TIMEOUT_MS);
    if (!saved.exists()) return;
    const token = saved.data().token;
    await eraseCollection(catalogItemsPath(token));
    const batch = writeBatch(firestore);
    batch.update(doc(firestore, 'catalogs', token), { closed: true, phone: '', updatedAt: Date.now() });
    batch.delete(keyRef);
    await withTimeout(batch.commit(), CLOUD_TIMEOUT_MS);
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Erases the offline cache of the cloud data, then reloads the app.
   *
   * The reload happens even when another open tab keeps the cache in use.
   *
   * @return promise that resolves before the reload
   */
  async function clearCacheAndReload() {
    try {
      await terminate(firestore);
      await clearIndexedDbPersistence(firestore);
    } finally {
      window.location.reload();
    }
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
     * @param filter - optional object with field, op ('>=' or '==') and value, or null
     * @param onError - called when the cloud stops sending updates
     * @return function that stops watching
     */
    subscribe(name, callback, filter, onError) {
      const reference = filter
        ? query(collection(firestore, name), where(filter.field, filter.op, filter.value))
        : collection(firestore, name);
      return onSnapshot(reference, (snapshot) => {
        callback(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
      }, onError);
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Watches one document and calls back with its data on every change.
     *
     * @param name - collection name
     * @param id - document id
     * @param callback - receives the document data, or null when it does not exist
     * @param onError - called when the cloud stops sending updates
     * @return function that stops watching
     */
    subscribeOne(name, id, callback, onError) {
      return onSnapshot(doc(firestore, name, id), (snapshot) => {
        callback(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null);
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
     * @param writes - list of objects with type (set, update or delete), collection, id and data
     * @return promise that resolves when the cloud confirms every write
     */
    commit(writes) {
      const commits = [];
      for (let start = 0; start < writes.length; start += MAX_BATCH_WRITES) {
        const batch = writeBatch(firestore);
        for (const write of writes.slice(start, start + MAX_BATCH_WRITES)) {
          const reference = doc(firestore, write.collection, write.id);
          if (write.type === 'update') batch.update(reference, write.data);
          else if (write.type === 'delete') batch.delete(reference);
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
     * Access is signedOut, checking, unclaimed, owner, reseller, denied or offline.
     *
     * @param callback - receives the user, the access level and the reseller id
     * @return function that stops watching
     */
    watchAccess(callback) {
      return onAuthStateChanged(auth, async (firebaseUser) => {
        if (!firebaseUser) {
          callback({ user: null, access: 'signedOut', resellerId: null });
          return;
        }
        const user = { uid: firebaseUser.uid, name: firebaseUser.displayName || '', email: firebaseUser.email || '' };
        const cached = cachedAccess(user);
        callback({ user, ...(cached || { access: 'checking', resellerId: null }) });
        try {
          const found = await readAccess(user);
          callback({ user, ...found });
          if (found.access === 'owner') reservation.topUp(1).catch(() => {});
        } catch (error) {
          if (!cached) callback({ user, access: 'offline', resellerId: null });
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
     * @brief Signs out of the Google account, erases the data kept on this device and reloads the app.
     *
     * It first waits until the cloud has every change made on this device.
     *
     * @return promise that resolves after the sign out, or rejects when changes are still waiting
     */
    async signOut() {
      await withTimeout(waitForPendingWrites(firestore), CLOUD_TIMEOUT_MS);
      localStorage.removeItem(OWNER_CACHE_KEY);
      localStorage.removeItem(RESELLER_CACHE_KEY);
      await firebaseSignOut(auth);
      await clearCacheAndReload();
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 7, 2026
     *
     * @brief Deletes the signed in account and reloads the app.
     *
     * Google asks the user to confirm the account first. For the owner it erases every document of
     * the store, unless an earlier try already did. For a reseller it closes her catalog and removes the
     * link to her box, and the box stays with the owner.
     *
     * @param resellerId - id of the reseller, or null for the owner
     * @return promise that resolves after the account is deleted
     */
    async deleteAccount(resellerId) {
      const firebaseUser = auth.currentUser;
      await reauthenticateWithPopup(firebaseUser, new GoogleAuthProvider());
      if (resellerId) {
        await closeResellerCatalog(resellerId);
        await deleteBatch([doc(firestore, 'members', firebaseUser.uid)]);
      } else {
        const owner = await withTimeout(getDocFromServer(ownerRef), CLOUD_TIMEOUT_MS);
        if (owner.exists() && owner.data().uid === firebaseUser.uid) await eraseStore();
      }
      await deleteUser(firebaseUser);
      Object.keys(localStorage).filter((key) => key.startsWith(APP_KEY_PREFIX)).forEach((key) => localStorage.removeItem(key));
      await clearCacheAndReload();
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
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Links the signed in user to a reseller through an invite. The rules allow each invite once.
     *
     * @param token - invite token from the link
     * @param user - signed in user
     * @return promise with the reseller id
     */
    async acceptInvite(token, user) {
      const invite = await getDoc(doc(firestore, 'invites', token));
      if (!invite.exists() || invite.data().usedBy) throw new Error('invalid invite');
      const resellerId = invite.data().resellerId;
      const now = Date.now();
      const batch = writeBatch(firestore);
      batch.update(doc(firestore, 'invites', token), { usedBy: user.uid, usedAt: now });
      batch.set(doc(firestore, 'members', user.uid), {
        resellerId, inviteToken: token, name: user.name, email: user.email, joinedAt: now
      });
      await batch.commit();
      localStorage.setItem(RESELLER_CACHE_KEY, JSON.stringify({ uid: user.uid, resellerId }));
      return resellerId;
    }
  };
}
