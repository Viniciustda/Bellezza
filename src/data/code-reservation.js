/**
 * @file code-reservation.js
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Keeps on the device a block of piece numbers reserved in the cloud.
 *
 * Each device reserves a block of numbers while online and uses it offline. The numbers never
 * repeat across devices. With a single device the codes stay in sequence.
 */

const BLOCK_KEY = 'bellezza-code-block';
// Convention: enough codes for a large purchase made offline.
const BLOCK_SIZE = 30;

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Reads the block saved on this device.
 *
 * @param projectId - Firebase project id, so blocks of different projects never mix
 * @return block with next and end (end is exclusive)
 */
function readBlock(projectId) {
  try {
    const saved = JSON.parse(localStorage.getItem(BLOCK_KEY));
    if (saved && saved.projectId === projectId) return saved;
  } catch (error) {
    localStorage.removeItem(BLOCK_KEY);
  }
  return { projectId, next: 0, end: 0 };
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Saves the block on this device.
 *
 * @param block - block with projectId, next and end
 */
function saveBlock(block) {
  localStorage.setItem(BLOCK_KEY, JSON.stringify(block));
}

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Creates the reservation for one project.
 *
 * @param projectId - Firebase project id
 * @param reserveInCloud - async function that receives a count and returns the first reserved number
 * @return object with take and topUp
 */
export function createCodeReservation(projectId, reserveInCloud) {
  let queue = Promise.resolve();

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Makes sure the device holds at least the given amount of numbers.
   *
   * @param minimum - numbers the device must hold
   * @return promise that resolves when the block is large enough
   */
  async function topUp(minimum) {
    const before = readBlock(projectId);
    if (before.end - before.next >= minimum) return;
    const count = Math.max(BLOCK_SIZE, minimum - (before.end - before.next));
    const first = await reserveInCloud(count);
    // The block is read again because another tab may have used numbers during the wait.
    const block = readBlock(projectId);
    const available = block.end - block.next;
    // A new block in sequence with the old one extends it, otherwise the old leftover is dropped.
    if (first === block.end && available > 0) {
      saveBlock({ projectId, next: block.next, end: first + count });
    } else {
      saveBlock({ projectId, next: first, end: first + count });
    }
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Takes numbers from the block, reserving more first when online.
   *
   * @param count - amount of numbers needed
   * @return promise with the list of numbers
   */
  async function take(count) {
    if (navigator.onLine) {
      try {
        await topUp(count);
      } catch (error) {
        // Offline in practice: the saved block is used below.
      }
    }
    const block = readBlock(projectId);
    if (block.end - block.next < count) {
      throw new Error('Sem internet para criar novos códigos. Conecte o celular na internet e tente de novo.');
    }
    const numbers = [];
    for (let i = 0; i < count; i++) numbers.push(block.next + i);
    saveBlock({ projectId, next: block.next + count, end: block.end });
    return numbers;
  }

  /**
   * @author Vinicius Trindade
   * @date Dec 6, 2026
   *
   * @brief Runs one reservation step at a time, in this tab and across the open tabs.
   *
   * @param step - async function that reads and writes the block
   * @return promise with the result of the step
   */
  function exclusive(step) {
    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Runs the step holding the browser lock of the block, when the browser has locks.
     *
     * @return promise with the result of the step
     */
    function run() {
      return navigator.locks ? navigator.locks.request(BLOCK_KEY, step) : step();
    }

    const result = queue.then(run, run);
    queue = result.catch(() => {});
    return result;
  }

  return {
    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Takes numbers without overlapping another reservation step.
     *
     * @param count - amount of numbers needed
     * @return promise with the list of numbers
     */
    take(count) {
      return exclusive(() => take(count));
    },

    /**
     * @author Vinicius Trindade
     * @date Dec 6, 2026
     *
     * @brief Fills the block without overlapping another reservation step.
     *
     * @param minimum - numbers the device must hold
     * @return promise that resolves when the block is large enough
     */
    topUp(minimum) {
      return exclusive(() => topUp(minimum));
    }
  };
}
