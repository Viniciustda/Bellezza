/**
 * @file toast.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Short message at the bottom of the screen, with an optional undo button.
 */

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the message.
 *
 * @param message - object with text and an optional undo function
 * @param onClose - called after the undo button is pressed
 * @return toast element, or nothing when there is no message
 */
export function Toast({ message, onClose }) {
  if (!message) return null;
  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Undoes the action and closes the message.
   */
  function undo() {
    message.undo();
    onClose();
  }
  return (
    <div class="floating toast" role="status">
      <span class="toast-text">{message.text}</span>
      {message.undo && <button class="toast-action" onClick={undo}>Desfazer</button>}
    </div>
  );
}
