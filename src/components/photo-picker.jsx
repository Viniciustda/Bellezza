/**
 * @file photo-picker.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Button that takes a photo with the camera, or picks one from the gallery, and shows it.
 */

import { useRef, useState } from 'preact/hooks';
import { preparePhoto } from '../services/photo.js';
import { Icon } from './icon.jsx';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the photo button.
 *
 * @param image - image shown now, or null
 * @param onPhoto - called with the prepared photo (thumb and full)
 * @param height - height in pixels
 * @param emptyText - text shown when there is no image
 * @return button element
 */
export function PhotoPicker({ image, onPhoto, height, emptyText }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Prepares the chosen photo and hands it to the screen.
   *
   * @param event - change event of the file input
   */
  async function choose(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      onPhoto(await preparePhoto(file));
    } catch (problem) {
      setError(problem.message);
    }
    setBusy(false);
  }

  let text = image ? 'Trocar foto' : emptyText;
  if (busy) text = 'Preparando a foto...';
  if (error) text = error;

  return (
    <button type="button" class={image ? 'photo-picker filled' : 'photo-picker'} style={{ height: height + 'px' }} onClick={() => inputRef.current.click()}>
      {image && <img src={image} alt="" />}
      {!image && <Icon name="camera" size={36} />}
      <span class="photo-picker-text">{text}</span>
      <input ref={inputRef} type="file" accept="image/*" onChange={choose} hidden />
    </button>
  );
}
