/**
 * @file photos-field.jsx
 * @author Vinicius Trindade
 * @date Dec 8, 2026
 *
 * @brief Photos of a piece in a form: the cover on top and up to three more photos below.
 *
 * Each entry is a new photo, with thumb and full, or a saved one, with its id and loaded image.
 */

import { Icon } from './icon.jsx';
import { PhotoPicker } from './photo-picker.jsx';

// Convention: the cover and three more photos show the piece from every side and keep each piece
// at about 240 KB of photos.
export const MAX_PHOTOS = 4;
// Convention: side of the small photos below the cover.
const TILE_SIDE = 76;

// Counter that gives each new photo its own key in the form.
let newPhotoCount = 0;

/**
 * @author Vinicius Trindade
 * @date Dec 8, 2026
 *
 * @brief Turns a photo just prepared into a form entry.
 *
 * @param photo - prepared photo with thumb and full
 * @return entry with a unique key
 */
function newEntry(photo) {
  newPhotoCount += 1;
  return { key: 'new-' + newPhotoCount, image: photo.full, photo };
}

/**
 * @author Vinicius Trindade
 * @date Dec 8, 2026
 *
 * @brief Draws the photos of a piece.
 *
 * @param entries - list of entries with key, image and either photo (new) or id (saved), the cover first
 * @param onChange - called with a function that turns the current list into the new one
 * @param height - cover height in pixels
 * @param emptyText - text of the cover button when there is no photo
 * @param fallback - image shown on the cover while the saved one loads, optional
 * @return field element
 */
export function PhotosField({ entries, onChange, height, emptyText, fallback }) {
  const cover = entries[0];

  /**
   * @author Vinicius Trindade
   * @date Dec 8, 2026
   *
   * @brief Puts a new photo as the cover, or replaces the cover.
   *
   * @param photo - prepared photo
   */
  function setCover(photo) {
    onChange((current) => [newEntry(photo), ...current.slice(1)]);
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 8, 2026
   *
   * @brief Removes a photo. When the cover goes, the next photo becomes the cover.
   *
   * @param key - key of the entry
   */
  function remove(key) {
    onChange((current) => current.filter((entry) => entry.key !== key));
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 8, 2026
   *
   * @brief Makes a photo the cover.
   *
   * @param key - key of the entry
   */
  function makeCover(key) {
    onChange((current) => [...current.filter((entry) => entry.key === key), ...current.filter((entry) => entry.key !== key)]);
  }

  return (
    <div class="photos-field">
      <div class="photos-cover">
        <PhotoPicker image={cover ? cover.image || fallback : null} onPhoto={setCover} height={height} emptyText={emptyText} />
        {cover && <button type="button" class="photo-remove" onClick={() => remove(cover.key)} aria-label="Apagar a foto da capa"><Icon name="close" size={18} /></button>}
      </div>
      {cover && (
        <div class="photos-row">
          {entries.slice(1).map((entry) => (
            <div key={entry.key} class="photo-tile" style={{ width: TILE_SIDE + 'px', height: TILE_SIDE + 'px' }}>
              <button type="button" class="photo-tile-image" onClick={() => makeCover(entry.key)} aria-label="Usar como capa">
                {entry.image && <img src={entry.image} alt="" />}
              </button>
              <button type="button" class="photo-remove small" onClick={() => remove(entry.key)} aria-label="Apagar foto"><Icon name="close" size={14} /></button>
            </div>
          ))}
          {entries.length < MAX_PHOTOS && (
            <div class="photo-tile" style={{ width: TILE_SIDE + 'px', height: TILE_SIDE + 'px' }}>
              <PhotoPicker image={null} onPhoto={(photo) => onChange((current) => [...current, newEntry(photo)].slice(0, MAX_PHOTOS))} height={TILE_SIDE} emptyText="Mais" />
            </div>
          )}
        </div>
      )}
      {entries.length > 1 && <span class="label">Toque numa foto de baixo para ela virar a capa.</span>}
    </div>
  );
}
