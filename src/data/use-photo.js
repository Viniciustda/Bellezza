/**
 * @file use-photo.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Hooks that load the large photos of a piece from the storage.
 */

import { useEffect, useState } from 'preact/hooks';

/**
 * @author Vinicius Trindade
 * @date Dec 8, 2026
 *
 * @brief Gives the ids of every photo of a piece, the cover first.
 *
 * @param piece - piece or catalog item with photoId and extraPhotoIds
 * @return list of photo ids
 */
export function photoIdsOf(piece) {
  if (!piece || !piece.photoId) return [];
  return [piece.photoId, ...(piece.extraPhotoIds || [])];
}

/**
 * @author Vinicius Trindade
 * @date Dec 8, 2026
 *
 * @brief Hook that loads several large photos.
 *
 * @param storage - storage object
 * @param ids - ids of the photo documents
 * @return list of images as data URLs, in the order of the ids, with null while loading
 */
export function usePhotos(storage, ids) {
  const [images, setImages] = useState({});
  const idsText = ids.join(',');
  useEffect(() => {
    let active = true;
    for (const id of ids) {
      storage.getOne('photos', id)
        .then((photo) => active && photo && setImages((current) => ({ ...current, [id]: photo.image })))
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [storage, idsText]);
  return ids.map((id) => images[id] || null);
}
