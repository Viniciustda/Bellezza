/**
 * @file storage-local.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Test storage that keeps every collection in the browser of this device.
 *
 * It offers the same functions as the Firestore storage, so the app runs without a Firebase project.
 */

const DATABASE_KEY = 'bellezza-test-database';
const TEST_RESELLER_KEY = 'bellezza-test-reseller';
const LOCAL_USER = { uid: 'local', name: 'Modo de teste', email: '' };

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Creates the local storage.
 *
 * @return storage object
 */
export function createLocalStorage() {
  const listeners = new Set();
  let database = load();

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Reads the database saved in the browser.
   *
   * @return database with collections and counter
   */
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(DATABASE_KEY));
      if (saved && saved.collections) return saved;
    } catch (error) {
      localStorage.removeItem(DATABASE_KEY);
    }
    return { collections: {}, counter: 1 };
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Saves the database and notifies every listener.
   */
  function persist() {
    localStorage.setItem(DATABASE_KEY, JSON.stringify(database));
    listeners.forEach((notify) => notify());
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Lists the documents of a collection that pass an optional filter.
   *
   * @param name - collection name
   * @param filter - optional object with field, op ('>=' or '==') and value
   * @return list of documents with their id
   */
  function list(name, filter) {
    const documents = Object.entries(database.collections[name] || {}).map(([id, data]) => ({ id, ...data }));
    if (!filter) return documents;
    if (filter.op === '==') return documents.filter((doc) => doc[filter.field] === filter.value);
    return documents.filter((doc) => doc[filter.field] >= filter.value);
  }

  return {
    mode: 'local',
    projectId: 'local',

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Watches a collection and calls back with all its documents on every change.
     *
     * @param name - collection name
     * @param callback - receives the list of documents
     * @param filter - optional object with field, op and value, or null
     * @param onError - not used, the local storage always sends updates
     * @return function that stops watching
     */
    subscribe(name, callback, filter, onError) {
      /**
       * @author Vinicius Trindade
       * @date Dec 6, 2026
       *
       * @brief Sends the current documents of the collection.
       */
      function notify() {
        callback(list(name, filter));
      }

      listeners.add(notify);
      notify();
      return () => listeners.delete(notify);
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
     * @param onError - not used, the local storage always sends updates
     * @return function that stops watching
     */
    subscribeOne(name, id, callback, onError) {
      /**
       * @author Vinicius Trindade
       * @date Dec 6, 2026
       *
       * @brief Sends the current data of the document.
       */
      function notify() {
        const data = (database.collections[name] || {})[id];
        callback(data ? { id, ...data } : null);
      }

      listeners.add(notify);
      notify();
      return () => listeners.delete(notify);
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Reads one document.
     *
     * @param name - collection name
     * @param id - document id
     * @return promise with the document data, or null
     */
    async getOne(name, id) {
      const data = (database.collections[name] || {})[id];
      return data ? { id, ...data } : null;
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Creates a new document id.
     *
     * @return id
     */
    newId() {
      return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Applies a group of writes at once.
     *
     * @param writes - list of objects with type (set, update or delete), collection, id and data
     * @return promise that resolves when the writes are saved
     */
    async commit(writes) {
      for (const write of writes) {
        const collection = database.collections[write.collection] || (database.collections[write.collection] = {});
        if (write.type === 'delete') delete collection[write.id];
        else collection[write.id] = write.type === 'update' ? { ...collection[write.id], ...write.data } : write.data;
      }
      persist();
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Reserves sequential piece numbers.
     *
     * @param count - amount of numbers
     * @return promise with the list of numbers
     */
    async takeNumbers(count) {
      const numbers = [];
      for (let i = 0; i < count; i++) numbers.push(database.counter + i);
      database.counter += count;
      persist();
      return numbers;
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Calls back with the test user: the owner, or a reseller chosen with viewAsReseller.
     *
     * @param callback - receives the user, the access level and the reseller id
     * @return function that stops watching
     */
    watchAccess(callback) {
      const resellerId = localStorage.getItem(TEST_RESELLER_KEY);
      callback({ user: LOCAL_USER, access: resellerId ? 'reseller' : 'owner', resellerId });
      return () => {};
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Opens the app as a reseller, or back as the owner, to try both apps in test mode.
     *
     * @param resellerId - reseller to view as, or null for the owner
     */
    viewAsReseller(resellerId) {
      if (resellerId) localStorage.setItem(TEST_RESELLER_KEY, resellerId);
      else localStorage.removeItem(TEST_RESELLER_KEY);
      window.location.hash = '#/';
      window.location.reload();
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Does nothing in test mode, where there is no sign in.
     */
    async signIn() {},

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Does nothing in test mode, where there is no sign in.
     */
    async signOut() {},

    /**
     * @author Vinicius Trindade
     * @date Dec 7, 2026
     *
     * @brief Erases the test data of this device and reloads the app.
     *
     * @return promise that resolves after the data is erased
     */
    async deleteAccount() {
      localStorage.removeItem(DATABASE_KEY);
      localStorage.removeItem(TEST_RESELLER_KEY);
      window.location.hash = '#/';
      window.location.reload();
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Does nothing in test mode, where the user is already the owner.
     */
    async claimOwner() {},

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Refuses invites in test mode, where viewAsReseller opens the reseller app.
     *
     * @return promise that always fails
     */
    async acceptInvite() {
      throw new Error('test mode has no invites');
    }
  };
}
