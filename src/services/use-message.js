/**
 * @file use-message.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Hook for the short message shown at the bottom of the screen, with an optional undo button.
 */

import { useRef, useState } from 'preact/hooks';

// Convention: time a message stays on screen, longer when it offers to undo.
const MESSAGE_MS = 4000;
const UNDO_MESSAGE_MS = 7000;

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Keeps the current message and hides it after a while.
 *
 * @return object with message, showMessage(text, undo) and closeMessage()
 */
export function useMessage() {
  const [message, setMessage] = useState(null);
  const timer = useRef(null);

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Shows a message.
   *
   * @param text - message text
   * @param undo - optional function run by the undo button
   */
  function showMessage(text, undo) {
    clearTimeout(timer.current);
    setMessage({ text, undo });
    timer.current = setTimeout(() => setMessage(null), undo ? UNDO_MESSAGE_MS : MESSAGE_MS);
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Hides the message.
   */
  function closeMessage() {
    clearTimeout(timer.current);
    setMessage(null);
  }

  return { message, showMessage, closeMessage };
}
