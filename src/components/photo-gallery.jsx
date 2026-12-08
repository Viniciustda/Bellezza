/**
 * @file photo-gallery.jsx
 * @author Vinicius Trindade
 * @date Dec 8, 2026
 *
 * @brief Large photo of a piece with the small photos below, to switch between them.
 */

import { useState } from 'preact/hooks';
import { PieceThumb } from './piece-thumb.jsx';
import { photoIdsOf, usePhotos } from '../data/use-photo.js';

// Convention: side of the small photos below the large one.
const TILE_SIDE = 60;

/**
 * @author Vinicius Trindade
 * @date Dec 8, 2026
 *
 * @brief Draws the gallery.
 *
 * @param storage - storage object
 * @param piece - piece or catalog item with thumb, photoId and extraPhotoIds
 * @param height - height of the large photo in pixels
 * @return gallery element
 */
export function PhotoGallery({ storage, piece, height }) {
  const ids = photoIdsOf(piece);
  const images = usePhotos(storage, ids);
  const [index, setIndex] = useState(0);
  const shown = Math.min(index, Math.max(ids.length - 1, 0));

  return (
    <div class="gallery">
      <PieceThumb piece={piece} image={images[shown]} size="wide" height={height} />
      {ids.length > 1 && (
        <div class="photos-row">
          {ids.map((id, position) => (
            <button key={id} type="button" class={position === shown ? 'photo-tile-image on' : 'photo-tile-image'}
              style={{ width: TILE_SIDE + 'px', height: TILE_SIDE + 'px' }} onClick={() => setIndex(position)} aria-label={'Foto ' + (position + 1)}>
              {images[position] && <img src={images[position]} alt="" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
