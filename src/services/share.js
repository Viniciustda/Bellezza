/**
 * @file share.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Links to share text: WhatsApp messages, invite links and copy to the clipboard.
 */

// Brazil country code, added to phone numbers typed with only the area code.
const COUNTRY_CODE = '55';
// Brazilian numbers have 10 or 11 digits with the area code.
const LOCAL_DIGITS = [10, 11];

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Builds a WhatsApp link that opens a chat with a message ready to send.
 *
 * @param phone - phone typed by the user, or empty to let WhatsApp ask for the contact
 * @param text - message
 * @return link
 */
export function whatsappLink(phone, text) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (LOCAL_DIGITS.includes(digits.length)) digits = COUNTRY_CODE + digits;
  return 'https://wa.me/' + digits + '?text=' + encodeURIComponent(text);
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Builds the invite link of a reseller on the address where the app is open.
 *
 * @param token - invite token
 * @return link
 */
export function inviteLink(token) {
  return window.location.origin + window.location.pathname + '#/convite/' + token;
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Copies text to the clipboard.
 *
 * @param text - text to copy
 * @return promise with true when copied
 */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    return false;
  }
}
