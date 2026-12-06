/**
 * @file use-photo.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Hook that loads the large photo of a piece from the storage.
 */

import { useEffect, useState } from 'preact/hooks';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Hook that loads the large photo of a piece.
 *
 * @param storage - storage object
 * @param photoId - id of the photo document, or null
 * @return image as a data URL, or null while loading or when there is none
 */
export function usePhoto(storage, photoId) {
  const [image, setImage] = useState(null);
  useEffect(() => {
    let active = true;
    setImage(null);
    if (photoId) {
      storage.getOne('photos', photoId)
        .then((photo) => active && photo && setImage(photo.image))
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [storage, photoId]);
  return image;
}
