/**
 * @file photo.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Shrinks a photo taken with the camera into a small preview and a larger image, and makes the
 * preview of a photo already saved.
 *
 * Both images are JPEG texts small enough to be saved inside the database documents.
 */

// Convention: preview shown in the lists, a few KB.
const THUMB_SIZE = 160;
const THUMB_QUALITY = 0.7;
// Convention: image shown on the piece screen, tens of KB, far below the 1 MB limit of a Firestore document.
const FULL_SIZE = 800;
const FULL_QUALITY = 0.72;

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Loads an image file into an image element.
 *
 * @param file - image file chosen by the user
 * @return promise with the loaded image
 */
function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Não deu para abrir essa foto.'));
    };
    image.src = url;
  });
}

/**
 * @author Vinicius Trindade
 * @date Dec 8, 2026
 *
 * @brief Loads an image from a data URL into an image element.
 *
 * @param url - image as a data URL
 * @return promise with the loaded image
 */
function loadUrl(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Não deu para abrir essa foto.'));
    image.src = url;
  });
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the image so its larger side fits the given size and exports it as JPEG.
 *
 * @param image - loaded image
 * @param maxSide - largest side in pixels
 * @param quality - JPEG quality between 0 and 1
 * @return JPEG image as a data URL
 */
function resize(image, maxSide, quality) {
  const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', quality);
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Prepares a photo to be saved.
 *
 * @param file - image file chosen by the user
 * @return promise with thumb and full images
 */
export async function preparePhoto(file) {
  const image = await loadImage(file);
  return { thumb: resize(image, THUMB_SIZE, THUMB_QUALITY), full: resize(image, FULL_SIZE, FULL_QUALITY) };
}

/**
 * @author Vinicius Trindade
 * @date Dec 8, 2026
 *
 * @brief Makes the small preview of a photo already saved, used when it becomes the cover.
 *
 * @param url - large image as a data URL
 * @return promise with the thumb as a data URL
 */
export async function thumbOf(url) {
  return resize(await loadUrl(url), THUMB_SIZE, THUMB_QUALITY);
}
