import React, { useEffect, useRef, useState } from 'react'

const paths = {
  book: <><path d="M4 5.5c2.6-.5 5.2.1 8 1.6 2.8-1.5 5.4-2.1 8-1.6v12.2c-2.6-.5-5.2.1-8 1.6-2.8-1.5-5.4-2.1-8-1.6V5.5Z"/><path d="M12 7.1v12"/></>,
  home: <><path d="m3.5 11 8.5-7 8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.5 20v-5h5v5"/></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M7.5 3v4M16.5 3v4M3.5 9.5h17"/><path d="M8 13h2M14 13h2M8 17h2M14 17h2"/></>,
  user: <><circle cx="12" cy="8" r="3.5"/><path d="M5 20c.7-3.7 3.3-5.6 7-5.6s6.3 1.9 7 5.6"/></>,
  library: <><path d="M4 5.5h4v14H4zM10 4h4v15.5h-4zM16 6.5h4v13h-4z"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5l1.5 1.5M17 17l1.5 1.5M18.5 5.5 17 7M7 17l-1.5 1.5"/></>,
  plus: <><path d="M12 5v14M5 12h14"/></>,
  search: <><circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.5 15.5 4.2 4.2"/></>,
  arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
  left: <><path d="M19 12H5M11 6l-6 6 6 6"/></>,
  right: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
  clock: <><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.2l3.5 2"/></>,
  flame: <><path d="M13.2 2.5c.3 3.4-2 4.3-3.3 6.2-1.2 1.8-.8 3.2.1 4.1.1-1.8 1.1-3 2.4-3.7-.2 2.6 1.4 3.7 2.2 5.2.6 1.1.4 2.4-.5 3.2 2.7-.5 4.6-2.8 4.6-5.7 0-4.3-3.1-7.1-5.5-9.3Z"/><path d="M11.8 21.5c-3.3 0-5.8-2.3-5.8-5.5 0-2 .8-3.6 2.2-5.1"/></>,
  trophy: <><path d="M8 4h8v4a4 4 0 0 1-8 0V4Z"/><path d="M8 5H4.5v2A4.5 4.5 0 0 0 9 11.5M16 5h3.5v2A4.5 4.5 0 0 1 15 11.5"/><path d="M12 12v4M8.5 20h7M10 16h4l1 4H9l1-4Z"/></>,
  target: <><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/></>,
  brain: <><path d="M9.5 4.2A3 3 0 0 0 4 6.4a3.2 3.2 0 0 0-.8 5.9A3 3 0 0 0 5.7 17 3 3 0 0 0 9.5 20V4.2ZM14.5 4.2A3 3 0 0 1 20 6.4a3.2 3.2 0 0 1 .8 5.9A3 3 0 0 1 18.3 17a3 3 0 0 1-3.8 3V4.2Z"/></>,
  play: <><path d="M8 5.5v13l10-6.5-10-6.5Z"/></>,
  pause: <><path d="M8 5v14M16 5v14"/></>,
  volume: <><path d="M4 10v4h3l4 3V7L7 10H4Z"/><path d="M15 9.5a3.5 3.5 0 0 1 0 5M17.5 7a7 7 0 0 1 0 10"/></>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/></>,
  stop: <><rect x="7" y="7" width="10" height="10" rx="2"/></>,
  check: <><path d="m5 12.5 4.5 4.5L19 6.5"/></>,
  close: <><path d="m6 6 12 12M18 6 6 18"/></>,
  chevron: <><path d="m8 10 4 4 4-4"/></>,
  up: <><path d="m6 14 6-6 6 6"/></>,
  down: <><path d="m6 10 6 6 6-6"/></>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4.5 15.5v3A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5v-3"/></>,
  download: <><path d="M12 4v12M7 11l5 5 5-5"/><path d="M4.5 19.5h15"/></>,
  trash: <><path d="M4.5 6.5h15M9 4h6l1 2.5H8L9 4ZM6.5 6.5 7.5 20h9l1-13.5"/><path d="M10 10.5v6M14 10.5v6"/></>,
  edit: <><path d="m4.5 19.5 4.2-1 10-10a2 2 0 0 0-2.8-2.8l-10 10-1.4 3.8Z"/><path d="m14.5 7.5 2.8 2.8"/></>,
  filter: <><path d="M4 5h16l-6.2 7.2V19l-3.6 1.5v-8.3L4 5Z"/></>,
  grid: <><rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/></>,
  list: <><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.8" cy="6" r="1"/><circle cx="4.8" cy="12" r="1"/><circle cx="4.8" cy="18" r="1"/></>,
  spark: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 16 .7 2.1L22 19l-2.3.8L19 22l-.7-2.2L16 19l2.3-.9L19 16Z"/></>,
  chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></>,
  file: <><path d="M6 3h8l4 4v14H6V3Z"/><path d="M14 3v5h5M9 12h6M9 16h6"/></>,
  globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.4 3.8 5.5 3.8 9s-1.3 6.6-3.8 9c-2.5-2.4-3.8-5.5-3.8-9S9.5 5.4 12 3Z"/></>,
  sigma: <><path d="M18 4H6l7 8-7 8h12"/></>,
  code: <><path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/></>,
  languages: <><path d="M4 5h8v8H4zM6 9h4M6 11h3"/><path d="M10 13h10v7H10zM13 16h4M13 18h3"/><path d="M7 3v2M9 3v2M17 11v2M19 11v2"/></>,
  atom: <><circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(45 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-45 12 12)"/></>,
  flask: <><path d="M9 3h6M10 3v5L4.8 18a2 2 0 0 0 1.7 3h11a2 2 0 0 0 1.7-3L14 8V3"/><path d="M7 15h10"/></>,
  leaf: <><path d="M20 4c-8 0-14 3.5-14 10a5.5 5.5 0 0 0 5.5 5.5C18 19.5 20 12 20 4Z"/><path d="M4 21c2-5 6-8 11-10"/></>,
  pen: <><path d="m4 20 4.5-1 11-11a2.5 2.5 0 0 0-3.5-3.5l-11 11L4 20Z"/><path d="m14 6 4 4M4 20l4.5-1"/></>,
  landmark: <><path d="M3 9 12 3l9 6H3ZM5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 21h18M4 18h16"/></>,
  video: <><rect x="3.5" y="6" width="12" height="12" rx="2.5"/><path d="m15.5 10 5-2.5v9l-5-2.5"/></>,
  sparkle: <><path d="M12 2.5 14 9l6.5 2-6.5 2-2 6.5L10 13l-6.5-2L10 9l2-6.5Z"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 10.5V17M12 7.2v.1"/></>,
  refresh: <><path d="M20 11a8 8 0 0 0-14-4L4 9"/><path d="M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2"/><path d="M20 20v-5h-5"/></>,
  more: <><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></>,
}

export function Icon({ name, size = 18, strokeWidth = 1.7, className = '' }) {
  const shape = paths[name] || paths.spark
  return (
    <svg className={'lc-icon ' + className} width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {shape}
    </svg>
  )
}

export const SUBJECT_ICONS = {
  english: 'languages', math: 'sigma', programming: 'code', physics: 'atom', chemistry: 'flask',
  chinese: 'pen', biology: 'leaf', history: 'landmark', geography: 'globe',
}

export function SubjectGlyph({ subjectId, size = 20 }) {
  return <Icon name={SUBJECT_ICONS[subjectId] || 'book'} size={size} />
}
