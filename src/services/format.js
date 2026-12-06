/**
 * @file format.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Formats money, dates and names the Brazilian way, and reads money typed by the user.
 */

const moneyFormat = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const dateFormat = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
const monthFormat = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
const longDateFormat = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Writes a value in reais, such as R$ 129,00.
 *
 * @param value - value in reais
 * @return formatted text
 */
export function formatMoney(value) {
  return moneyFormat.format(value || 0);
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Reads a value typed by the user, such as "129,90" or "1.200".
 *
 * @param text - typed text
 * @return value in reais, or NaN when the text is not a number
 */
export function parseMoney(text) {
  const clean = String(text || '').replace(/[^\d,.]/g, '');
  if (!clean) return NaN;
  const normalized = clean.includes(',') ? clean.replace(/\./g, '').replace(',', '.') : clean.replace(/\.(?=\d{3}(\D|$))/g, '');
  return Math.round(parseFloat(normalized) * 100) / 100;
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Writes a value for an input field, such as "129,90".
 *
 * @param value - value in reais
 * @return text without the currency symbol
 */
export function moneyInputText(value) {
  return value ? value.toFixed(2).replace('.', ',') : '';
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Writes a date, such as 06/12/2026.
 *
 * @param time - time in milliseconds
 * @return formatted text
 */
export function formatDate(time) {
  return dateFormat.format(new Date(time));
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Writes the hour of a time, such as 14:30.
 *
 * @param time - time in milliseconds
 * @return formatted text
 */
export function formatTime(time) {
  return timeFormat.format(new Date(time));
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Writes today's date in full, such as "sábado, 6 de dezembro".
 *
 * @return formatted text
 */
export function formatToday() {
  return longDateFormat.format(new Date());
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Gives the time when today started.
 *
 * @return time in milliseconds
 */
export function startOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today.getTime();
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Gives the first name of a person.
 *
 * @param name - full name
 * @return first word of the name
 */
export function firstName(name) {
  return (name || '').trim().split(/\s+/)[0];
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Gives the time when a month started, counting months from the current one.
 *
 * @param offset - 0 for this month, -1 for the last one, 1 for the next one
 * @return time in milliseconds
 */
export function startOfMonth(offset) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + offset, 1).getTime();
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Writes the month of a time, such as "Dezembro de 2026".
 *
 * @param time - time in milliseconds
 * @return month text with a capital letter
 */
export function formatMonth(time) {
  const text = monthFormat.format(time);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Gives the initials of a name, such as "AS" for "Ana Souza".
 *
 * @param name - full name
 * @return up to two capital letters
 */
export function initials(name) {
  const words = (name || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (words[0][0] + last).toUpperCase();
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Writes an amount of pieces, such as "1 peça" or "3 peças".
 *
 * @param count - amount of pieces
 * @return text
 */
export function piecesText(count) {
  return count === 1 ? '1 peça' : count + ' peças';
}
