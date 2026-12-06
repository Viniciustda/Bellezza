/**
 * @file piece-history.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Entries of the history kept in each piece.
 */

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Creates a history entry for a piece.
 *
 * @param text - what happened
 * @return entry with time and text
 */
export function historyEntry(text) {
  return { at: Date.now(), text };
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Gives the history of a piece with one more entry.
 *
 * @param piece - piece with its history
 * @param text - what happened
 * @return new history list
 */
export function withHistory(piece, text) {
  return [...piece.history, historyEntry(text)];
}
