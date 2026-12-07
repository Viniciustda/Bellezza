/**
 * @file profile.js
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Hook with the personal data of the signed in account and the function that saves it.
 *
 * The owner keeps her name in profiles/{uid}. A reseller corrects the name, city and WhatsApp of her
 * own reseller document, which the owner also sees.
 */

import { useEffect, useState } from 'preact/hooks';

/**
 * @author Vinicius Trindade
 * @date Dec 7, 2026
 *
 * @brief Watches the personal data of the account.
 *
 * @param storage - storage object
 * @param user - signed in user, with uid, name and email
 * @param resellerId - id of the reseller, or null for the owner
 * @param onLoadError - called when the cloud stops sending updates
 * @param onSaveError - called when the cloud refuses a write
 * @return object with name, city, phone, email, loaded and save
 */
export function useProfile(storage, user, resellerId, onLoadError, onSaveError) {
  const [saved, setSaved] = useState(undefined);

  useEffect(() => {
    if (!storage || !user) return undefined;
    return resellerId
      ? storage.subscribeOne('resellers', resellerId, setSaved, onLoadError)
      : storage.subscribeOne('profiles', user.uid, setSaved, onLoadError);
  }, [storage, user && user.uid, resellerId]);

  /**
   * @author Vinicius Trindade
   * @date Dec 7, 2026
   *
   * @brief Saves the personal data. The screen does not wait for the cloud.
   *
   * @param fields - name, and for a reseller also city and phone
   */
  function save(fields) {
    const write = resellerId
      ? { type: 'update', collection: 'resellers', id: resellerId, data: { name: fields.name, city: fields.city, phone: fields.phone, updatedAt: Date.now() } }
      : { type: 'set', collection: 'profiles', id: user.uid, data: { name: fields.name, updatedAt: Date.now() } };
    storage.commit([write]).catch(onSaveError);
  }

  const data = saved || {};
  return {
    name: data.name || (user && user.name) || '',
    city: data.city || '',
    phone: data.phone || '',
    email: user ? user.email : '',
    loaded: saved !== undefined,
    save
  };
}
