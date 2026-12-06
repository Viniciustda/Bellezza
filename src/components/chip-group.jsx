/**
 * @file chip-group.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Row of round buttons where the user picks one option.
 */

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws the options and marks the chosen one.
 *
 * @param options - list of objects with value, label and an optional dot color
 * @param value - chosen value
 * @param onChange - called with the new value
 * @param scroll - true to keep the options in one line that scrolls sideways
 * @param label - accessible name of the group
 * @param children - extra buttons drawn after the options
 * @return group element
 */
export function ChipGroup({ options, value, onChange, scroll, label, children }) {
  return (
    <div class={scroll ? 'chips scroll' : 'chips'} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          class={option.value === value ? 'chip selected' : 'chip'}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.dot && <span class="dot" style={{ background: option.dot }} />}
          {option.label}
        </button>
      ))}
      {children}
    </div>
  );
}
