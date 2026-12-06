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
   * @param filter - optional object with field and minimum
   * @return list of documents with their id
   */
  function list(name, filter) {
    const documents = Object.entries(database.collections[name] || {}).map(([id, data]) => ({ id, ...data }));
    return filter ? documents.filter((doc) => doc[filter.field] >= filter.minimum) : documents;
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
     * @param filter - optional object with field and minimum, or null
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
     * @param writes - list of objects with type (set or update), collection, id and data
     * @return promise that resolves when the writes are saved
     */
    async commit(writes) {
      for (const write of writes) {
        const collection = database.collections[write.collection] || (database.collections[write.collection] = {});
        collection[write.id] = write.type === 'update' ? { ...collection[write.id], ...write.data } : write.data;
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
     * @brief Calls back with the test user, who is always the owner.
     *
     * @param callback - receives the user and the access level
     * @return function that stops watching
     */
    watchAccess(callback) {
      callback({ user: LOCAL_USER, access: 'owner' });
      return () => {};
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
     * @date Dec 6, 2026
     *
     * @brief Does nothing in test mode, where the user is already the owner.
     */
    async claimOwner() {}
  };
}
