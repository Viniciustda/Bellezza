/**
 * @file notice-bell.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Bell with the notices of the owner: sales marked by the resellers in their apps.
 */

import { useState } from 'preact/hooks';
import { useApp } from '../app-context.js';
import { Icon } from './icon.jsx';
import { navigate } from '../services/router.js';
import { firstName, formatDate, formatTime } from '../services/format.js';

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Gives the key of a sale mark, which changes when the reseller marks the piece again.
 *
 * @param item - box item marked as sold
 * @return key with the code and the sale id
 */
export function markKey(item) {
  return item.code + '@' + item.saleId;
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Builds one notice per reseller that has pieces marked as sold.
 *
 * @param itemsByReseller - map from reseller id to box items
 * @param resellersById - map from reseller id to reseller
 * @param seen - set of mark keys the owner already saw
 * @return list of notices with resellerId, text, last and isNew, newest first
 */
function buildNotices(itemsByReseller, resellersById, seen) {
  const notices = [];
  itemsByReseller.forEach((items, resellerId) => {
    const sold = items.filter((item) => item.soldAt);
    const reseller = resellersById.get(resellerId);
    if (sold.length === 0 || !reseller) return;
    const last = Math.max(...sold.map((item) => item.soldAt));
    const pieces = sold.length === 1 ? '1 peça como vendida' : sold.length + ' peças como vendidas';
    const isNew = sold.some((item) => !seen.has(markKey(item)));
    notices.push({ resellerId, text: firstName(reseller.name) + ' marcou ' + pieces, last, isNew });
  });
  return notices.sort((a, b) => b.last - a.last);
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the bell and, when open, the list of notices.
 *
 * @param seen - set of mark keys the owner already saw
 * @param onSeen - called when the owner opens the list, to mark every current notice as seen
 * @return bell element
 */
export function NoticeBell({ seen, onSeen }) {
  const { data } = useApp();
  const [open, setOpen] = useState(false);
  const notices = buildNotices(data.itemsByReseller, data.resellersById, seen);
  const unseen = notices.filter((notice) => notice.isNew).length;

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Opens the list and marks every notice as seen.
   */
  function show() {
    onSeen();
    setOpen(true);
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Opens the reseller of a notice.
   *
   * @param resellerId - reseller id
   */
  function openReseller(resellerId) {
    setOpen(false);
    navigate('/revendedora/' + resellerId);
  }

  let label = 'Avisos';
  if (unseen === 1) label = 'Avisos: 1 novo';
  if (unseen > 1) label = 'Avisos: ' + unseen + ' novos';
  return (
    <>
      <button class="bell" onClick={show} aria-label={label}>
        <Icon name="bell" />
        {unseen > 0 && <span class="bell-count">{unseen}</span>}
      </button>
      {open && (
        <div class="overlay" onClick={(event) => event.target === event.currentTarget && setOpen(false)}>
          <div class="sheet" role="dialog" aria-modal="true" aria-label="Avisos">
            <div class="sheet-handle" />
            <h2>Avisos</h2>
            {notices.length === 0 && <p class="muted">Nenhum aviso agora.</p>}
            {notices.map((notice) => (
              <button key={notice.resellerId} class="card row notice" onClick={() => openReseller(notice.resellerId)}>
                <span class="notice-dot" />
                <span class="row-main">
                  <span class="row-title">{notice.text}</span>
                  <span class="row-detail">{'Pelo app dela · ' + formatDate(notice.last) + ' às ' + formatTime(notice.last)}</span>
                </span>
                <Icon name="chevron" />
              </button>
            ))}
            <button class="link-button" onClick={() => setOpen(false)}>Fechar</button>
          </div>
        </div>
      )}
    </>
  );
}
