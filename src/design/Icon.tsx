import type { SVGProps } from 'react'

// The icon set: one weight, one color (currentColor), drawn on a 24px grid with 2px round strokes.
// Icons never carry their own colors; the surface they sit on does. Add here, not inline in pages.
const PATHS: Record<string, string> = {
  play: 'M8 5.5v13l11-6.5z',
  pause: 'M7 5h4v14H7zm6 0h4v14h-4z',
  stop: 'M6 6h12v12H6z',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  check: 'M5 12.5l4.5 4.5L19 7',
  x: 'M6 6l12 12M18 6L6 18',
  chevronRight: 'M9 6l6 6-6 6',
  chevronLeft: 'M15 6l-6 6 6 6',
  chevronDown: 'M6 9l6 6 6-6',
  arrowLeft: 'M19 12H5m6-6l-6 6 6 6',
  drag: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
  trash: 'M4 7h16M9 7V4h6v3m-7 0l1 13h6l1-13',
  copy: 'M8 8h12v12H8zM4 16V4h12',
  edit: 'M4 20h4l10-10-4-4L4 16zM13 7l4 4',
  link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
  note: 'M5 4h11l3 3v13H5zM8 12h8M8 16h5',
  music: 'M9 18V6l10-2v12M9 18a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0zm10-2a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z',
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zm0-14v5l3 2',
  book: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 5v16M8 7h7',
  grid: 'M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z',
  sparkle: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z',
  mic: 'M12 15a3 3 0 003-3V6a3 3 0 00-6 0v6a3 3 0 003 3zm-6-3a6 6 0 0012 0M12 18v3',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  search: 'M11 18a7 7 0 100-14 7 7 0 000 14zm9 2l-4-4',
  pen: 'M3 21l3.5-1 11-11-2.5-2.5-11 11zM14 6l2.5 2.5',
  palette: 'M12 3a9 9 0 100 18c1.5 0 2-1 2-2s-1-2 1-2h1a3 3 0 003-3c0-6-4-11-7-11zM8 10h.01M12 7h.01M16 10h.01',
  stage: 'M3 20h18M5 20V9l7-5 7 5v11M9 20v-6h6v6',
  skipBack: 'M6 5v14M18 5l-10 7 10 7z',
  skipForward: 'M18 5v14M6 5l10 7-10 7z',
  flag: 'M5 21V4h12l-2 4 2 4H5',
  tap: 'M9 11V5a2 2 0 014 0v6m0-3a2 2 0 014 0v4m0-2a2 2 0 014 0v4c0 4-3 7-7 7h-2a6 6 0 01-5-2.7L4 13a1.6 1.6 0 012.6-1.9L9 13',
  volume: 'M4 10v4h3l4 4V6L7 10zM15 9a4 4 0 010 6m2.5-9a8 8 0 010 12',
  info: 'M12 21a9 9 0 100-18 9 9 0 000 18zm0-9v5m0-9h.01',
  lock: 'M6 11V8a6 6 0 1112 0v3M5 11h14v10H5z',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zm10 3a3 3 0 100-6 3 3 0 000 6z',
  body: 'M12 6a2 2 0 100-4 2 2 0 000 4zM7 9l5-1 5 1M12 8v6m0 0l-3 7m3-7l3 7',
  moon: 'M20 14.5A8 8 0 1110 4a6.5 6.5 0 0010 10.5z',
  route: 'M6 20a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM18 9a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM8.5 17.5H14a3 3 0 000-6h-4a3 3 0 010-6h5.5',
  settings: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z',
  headphones: 'M4 14v-2a8 8 0 0116 0v2M4 14h3v6H6a2 2 0 01-2-2zM20 14h-3v6h1a2 2 0 002-2z',
  trophy: 'M8 4h8v5a4 4 0 01-8 0zM8 6H5a3 3 0 003 3M16 6h3a3 3 0 01-3 3M12 13v4M9 20h6',
  board: 'M3 5h18v12H3zM8 21l4-4 4 4',
  cards: 'M4 8h12v12H4zM8 4h12v12',
  key: 'M8 16a4 4 0 100-8 4 4 0 000 8zM12 12h9m-3 0v3',
  download: 'M12 4v11m0 0l-4-4m4 4l4-4M5 20h14',
  checkCircle: 'M12 21a9 9 0 100-18 9 9 0 000 18zM8 12.5l3 3 5-6',
  playCircle: 'M12 21a9 9 0 100-18 9 9 0 000 18zM10 8.5v7l6-3.5z',
  image: 'M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M9 9h.01',
  share: 'M12 15V4m0 0L8 8m4-4l4 4M7 11H5v9h14v-9h-2',
  refresh: 'M20 12a8 8 0 11-2.3-5.7M20 4v5h-5',
  heart: 'M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z',
  star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.9l-5.3 2.8 1.1-5.9-4.3-4.1 5.9-.8z',
}

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 20, ...rest }: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  const filled = name === 'play' || name === 'pause' || name === 'stop' || name === 'skipBack' || name === 'skipForward'
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke={filled ? 'none' : 'currentColor'}
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      <path d={PATHS[name]} />
    </svg>
  )
}
