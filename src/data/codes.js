/**
 * @file codes.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Formats and reads the piece codes, such as BZ-0001.
 */

const CODE_PREFIX = 'BZ-';
// Four digits keep the codes aligned up to piece 9999. Larger numbers still work.
const CODE_DIGITS = 4;

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Turns a piece number into its code.
 *
 * @param number - sequential piece number
 * @return code, such as BZ-0001
 */
export function formatCode(number) {
  return CODE_PREFIX + String(number).padStart(CODE_DIGITS, '0');
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Reads a code typed by the user or read from a QR label.
 *
 * Accepts "BZ-0104", "bz 104", "0104" or "104".
 *
 * @param text - typed or scanned text
 * @return code in the standard form, or null when the text has no number
 */
export function parseCode(text) {
  const match = String(text || '').match(/\d+/);
  if (!match) return null;
  const number = parseInt(match[0], 10);
  return number > 0 ? formatCode(number) : null;
}
