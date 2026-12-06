/**
 * @file icon.jsx
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Line icons used by the app, drawn as SVG paths.
 */

const PATHS = {
  back: 'M15 5l-7 7 7 7',
  bag: 'M6 8h12l-1 12H7L6 8zM9 8a3 3 0 0 1 6 0',
  box: 'M3 7l9-4 9 4v10l-9 4-9-4V7zM3 7l9 4 9-4M12 11v10',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  scan: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10',
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M20 20l-4-4',
  edit: 'M4 20h4L19 9l-4-4L4 16v4zM13 7l4 4',
  print: 'M7 9V4h10v5M6 17H4v-7h16v7h-2M7 14h10v6H7z',
  close: 'M6 6l12 12M18 6L6 18',
  check: 'M5 12l5 5 9-10',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7',
  chevron: 'M9 5l7 7-7 7',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  people: 'M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14c2 .8 3 2.8 3 6',
  chart: 'M5 20V10M12 20V4M19 20v-7',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  whatsapp: 'M4 20l1.3-4A8 8 0 1 1 8 18.7zM9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  wallet: 'M4 7h15v12H4zM4 7l11-3v3M15 13h2'
};

export const TYPE_ICON_PATHS = {
  Brinco: 'M12 3v4M12 7c-3 3-4 5-4 7a4 4 0 0 0 8 0c0-2-1-4-4-7z',
  Colar: 'M4 4c0 6 3.5 10 8 10s8-4 8-10M12 14v2M10 18l2-2 2 2-2 2z',
  Anel: 'M6 15a6 6 0 1 0 12 0a6 6 0 1 0-12 0M9.5 6l2.5-3 2.5 3-2.5 3z',
  Pulseira: 'M3 12a9 5 0 1 0 18 0a9 5 0 1 0-18 0M7.5 12h.01M12 12h.01M16.5 12h.01',
  Tornozeleira: 'M3 9c3 4 15 4 18 0M12 13v3M10.5 17.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0'
};

/**
 * @author Vinicius Trindade
 * @date Dec 6, 2026
 *
 * @brief Draws one icon.
 *
 * @param name - icon name from the list above
 * @param size - side in pixels, 24 by default
 * @return SVG element
 */
export function Icon({ name, size }) {
  const style = size ? { width: size + 'px', height: size + 'px' } : undefined;
  return (
    <svg class="icon" viewBox="0 0 24 24" style={style} aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
