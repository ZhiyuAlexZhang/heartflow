// Flat, full-color illustrated icons. Two or three fills, no strokes, drawn on a 48px grid.
// These replace line icons everywhere a line icon would read as "generic admin UI".
import type { SVGProps } from 'react'

const C = {
  blue: '#149FE3', blueDark: '#0F7FBE', blueLight: '#7CCBF5',
  green: '#58CC02', greenDark: '#46A302', greenLight: '#9BE05A',
  red: '#FF4B4B', redDark: '#D63A3A', redLight: '#FF8A8A',
  yellow: '#FFC800', yellowDark: '#E0A800', yellowLight: '#FFE066',
  purple: '#CE82FF', purpleDark: '#A560E8', purpleLight: '#E3B8FF',
  orange: '#FF9600', orangeDark: '#D97E00', orangeLight: '#FFBE5C',
  cream: '#FFF4E6', brown: '#8A5A2B', white: '#FFFFFF', ink: '#4B4B4B', grey: '#AFAFAF', greyLight: '#E5E5E5',
}

export type FlatName = 'method' | 'settings' | 'book' | 'cards' | 'music' | 'moon' | 'mic' | 'note' | 'link' | 'pen' | 'eye' | 'star' | 'clock' | 'check' | 'play' | 'drum' | 'scarf' | 'flag' | 'board' | 'heart' | 'trophy' | 'lock'

export function FlatColor({ name, size = 40, mono, tone = 'color', ...rest }: { name: FlatName; size?: number; mono?: boolean; tone?: 'color' | 'white' | 'blue' } & SVGProps<SVGSVGElement>) {
  const p = tone === 'white' ? WHITE : tone === 'blue' ? BLUE : mono ? MONO : C
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true" {...rest}>
      {draw(name, p)}
    </svg>
  )
}
const BLUE = Object.fromEntries(Object.keys(C).map(k => [k, k === 'white' ? '#FFFFFF' : k === 'cream' ? '#EDF8FE' : k === 'ink' ? '#0A3B60' : k === 'brown' ? '#0E73A8' : k === 'greyLight' ? '#A6DEFB' : k === 'grey' ? '#6FCBF8' : k.endsWith('Light') ? '#A6DEFB' : k.endsWith('Dark') ? '#1899D6' : '#1CB0F6'])) as typeof C
const WHITE = Object.fromEntries(Object.keys(C).map(k => [k, k.endsWith('Light') ? 'rgba(255,255,255,0.75)' : k.endsWith('Dark') ? 'rgba(255,255,255,0.45)' : k === 'ink' || k === 'brown' ? 'rgba(0,0,0,0.25)' : '#FFFFFF'])) as typeof C
const MONO = Object.fromEntries(Object.keys(C).map(k => [k, k.endsWith('Light') ? '#D6D6D6' : k.endsWith('Dark') ? '#9A9A9A' : k === 'white' ? '#FFFFFF' : k === 'cream' ? '#F0F0F0' : '#BDBDBD'])) as typeof C

function draw(name: FlatName, c: typeof C) {
  switch (name) {
    case 'book': return (<>
      <rect x="8" y="8" width="32" height="34" rx="5" fill={c.blueDark} />
      <rect x="11" y="6" width="31" height="34" rx="5" fill={c.blue} />
      <rect x="11" y="6" width="9" height="34" rx="4" fill={c.blueDark} />
      <rect x="24" y="14" width="12" height="3" rx="1.5" fill={c.white} /><rect x="24" y="21" width="12" height="3" rx="1.5" fill={c.white} /><rect x="24" y="28" width="8" height="3" rx="1.5" fill={c.white} />
      <rect x="11" y="33" width="31" height="7" fill={c.blueDark} opacity=".35" />
    </>)
    case 'cards': return (<>
      <rect x="6" y="18" width="30" height="22" rx="4" fill={c.purpleDark} transform="rotate(-10 21 29)" />
      <rect x="10" y="12" width="30" height="22" rx="4" fill={c.purple} transform="rotate(-4 25 23)" />
      <rect x="14" y="8" width="30" height="22" rx="4" fill={c.purpleLight} />
      <rect x="14" y="22" width="30" height="8" fill={c.purple} opacity=".25" />
      <circle cx="24" cy="21" r="3.5" fill={c.white} /><rect x="27" y="11" width="2.5" height="10" fill={c.white} /><rect x="27" y="11" width="7" height="3" rx="1" fill={c.white} />
    </>)
    case 'method': return (<>
      <path d="M6 12q9-4 18 0v28q-9-4-18 0z" fill={c.orange} /><path d="M24 12q9-4 18 0v28q-9-4-18 0z" fill={c.orangeLight} />
      <path d="M6 12q9-4 18 0v6q-9-4-18 0z" fill={c.orangeDark} opacity=".35" />
      <rect x="10" y="20" width="10" height="2.5" rx="1.25" fill={c.white} /><rect x="10" y="26" width="10" height="2.5" rx="1.25" fill={c.white} /><rect x="28" y="20" width="10" height="2.5" rx="1.25" fill={c.white} opacity=".9" /><rect x="28" y="26" width="7" height="2.5" rx="1.25" fill={c.white} opacity=".9" />
    </>)
    case 'settings': return (<>
      <circle cx="24" cy="25" r="16" fill={c.greyLight} />
      <circle cx="24" cy="23" r="16" fill={c.grey} />
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x="21" y="2" width="6" height="8" rx="2" fill={c.grey} transform={`rotate(${i * 45} 24 23)`} />)}
      <circle cx="24" cy="23" r="7" fill={c.white} />
    </>)
    case 'music': return (<>
      <circle cx="16" cy="36" r="7" fill={c.redDark} /><circle cx="34" cy="32" r="7" fill={c.redDark} />
      <circle cx="15" cy="34" r="7" fill={c.red} /><circle cx="33" cy="30" r="7" fill={c.red} />
      <path d="M20 34V12l20-4v22" stroke={c.red} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 16l20-4" stroke={c.red} strokeWidth="5" strokeLinecap="round" />
    </>)
    case 'moon': return (<>
      <circle cx="24" cy="24" r="17" fill={c.yellow} />
      <circle cx="18" cy="18" r="4" fill={c.yellowDark} opacity=".6" /><circle cx="29" cy="28" r="5" fill={c.yellowDark} opacity=".6" /><circle cx="30" cy="16" r="2.5" fill={c.yellowDark} opacity=".6" />
      <path d="M4 10q4-6 8 0t8 0" stroke={c.blueLight} strokeWidth="3" strokeLinecap="round" fill="none" />
    </>)
    case 'mic': return (<>
      <rect x="17" y="6" width="14" height="24" rx="7" fill={c.orange} /><rect x="17" y="6" width="6" height="24" rx="3" fill={c.orangeLight} />
      <path d="M12 24a12 12 0 0024 0" stroke={c.orangeDark} strokeWidth="4" strokeLinecap="round" fill="none" />
      <rect x="22" y="35" width="4" height="7" fill={c.orangeDark} /><rect x="15" y="40" width="18" height="4" rx="2" fill={c.orangeDark} />
    </>)
    case 'note': return (<>
      <rect x="10" y="6" width="28" height="36" rx="5" fill={c.yellow} /><path d="M30 6v9h8" fill={c.yellowDark} />
      <rect x="16" y="20" width="16" height="3" rx="1.5" fill={c.ink} opacity=".5" /><rect x="16" y="27" width="16" height="3" rx="1.5" fill={c.ink} opacity=".5" /><rect x="16" y="34" width="10" height="3" rx="1.5" fill={c.ink} opacity=".5" />
    </>)
    case 'link': return (<>
      <rect x="6" y="19" width="22" height="12" rx="6" fill={c.blue} transform="rotate(-35 17 25)" />
      <rect x="20" y="17" width="22" height="12" rx="6" fill={c.blueDark} transform="rotate(-35 31 23)" />
      <rect x="17" y="22" width="14" height="4" rx="2" fill={c.white} transform="rotate(-35 24 24)" />
    </>)
    case 'pen': return (<>
      <rect x="20" y="4" width="12" height="30" rx="2" fill={c.green} transform="rotate(35 26 19)" />
      <rect x="20" y="4" width="4" height="30" fill={c.greenLight} transform="rotate(35 26 19)" />
      <path d="M10 42l3-10 7 7z" fill={c.cream} /><path d="M10 42l1.5-5 3.5 3.5z" fill={c.ink} />
    </>)
    case 'eye': return (<>
      <path d="M4 24q20-22 40 0q-20 22-40 0z" fill={c.blue} /><circle cx="24" cy="24" r="8" fill={c.white} /><circle cx="24" cy="24" r="4.5" fill={c.ink} /><circle cx="26" cy="22" r="1.5" fill={c.white} />
    </>)
    case 'star': return (<>
      <path d="M24 4l6 13 14 1.5-10.5 9.5 3 14L24 35l-12.5 7 3-14L4 18.5 18 17z" fill={c.yellowDark} />
      <path d="M24 7l5.3 11.5 12.4 1.3-9.3 8.4 2.7 12.4L24 34.4l-11.1 6.2 2.7-12.4-9.3-8.4 12.4-1.3z" fill={c.yellow} />
      <path d="M24 12l3.5 7.5 8 .9-6 5.4 1.8 8L24 29.7z" fill={c.yellowLight} />
    </>)
    case 'clock': return (<>
      <circle cx="24" cy="25" r="18" fill={c.blueDark} /><circle cx="24" cy="23" r="18" fill={c.blue} /><circle cx="24" cy="23" r="13" fill={c.white} />
      <path d="M24 14v9l6 4" stroke={c.ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </>)
    case 'check': return (<>
      <circle cx="24" cy="25" r="18" fill={c.greenDark} /><circle cx="24" cy="23" r="18" fill={c.green} />
      <path d="M14 24l7 7 13-14" stroke={c.white} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </>)
    case 'play': return (<>
      <circle cx="24" cy="25" r="18" fill={c.blueDark} /><circle cx="24" cy="23" r="18" fill={c.blue} /><path d="M19 14l14 9-14 9z" fill={c.white} />
    </>)
    case 'drum': return (<>
      <ellipse cx="24" cy="34" rx="17" ry="7" fill={c.redDark} /><rect x="7" y="18" width="34" height="16" fill={c.red} /><ellipse cx="24" cy="18" rx="17" ry="7" fill={c.cream} />
      <path d="M12 10l12 8M36 10l-12 8" stroke={c.brown} strokeWidth="3" strokeLinecap="round" /><circle cx="11" cy="9" r="3" fill={c.yellow} /><circle cx="37" cy="9" r="3" fill={c.yellow} />
    </>)
    case 'scarf': return (<>
      <path d="M6 14q12-10 20 0t18 0v14q-10 10-18 0t-20 0z" fill={c.purple} /><path d="M6 14q12-10 20 0t18 0v6q-10 10-18 0t-20 0z" fill={c.purpleLight} opacity=".7" />
      <path d="M8 30l-2 12 10-6zM40 30l2 12-10-6z" fill={c.purpleDark} />
    </>)
    case 'flag': return (<>
      <rect x="10" y="6" width="5" height="38" rx="2.5" fill={c.grey} /><path d="M15 8h24l-6 9 6 9H15z" fill={c.red} /><path d="M15 8h12v18H15z" fill={c.redDark} opacity=".3" />
    </>)
    case 'board': return (<>
      <rect x="4" y="8" width="40" height="28" rx="4" fill={c.greenDark} /><rect x="6" y="10" width="36" height="22" rx="2" fill={c.green} />
      <path d="M12 26q6-10 12 0t12 0" stroke={c.white} strokeWidth="3" strokeLinecap="round" fill="none" /><rect x="18" y="36" width="12" height="6" rx="2" fill={c.brown} />
    </>)
    case 'heart': return (<>
      <path d="M24 42S6 30 6 17a9 9 0 0118-3 9 9 0 0118 3c0 13-18 25-18 25z" fill={c.redDark} /><path d="M24 40S7 29 7 17a8 8 0 0117-2.7A8 8 0 0141 17c0 12-17 23-17 23z" fill={c.red} /><circle cx="15" cy="17" r="3" fill={c.redLight} />
    </>)
    case 'trophy': return (<>
      <path d="M14 6h20v12a10 10 0 01-20 0z" fill={c.yellow} /><path d="M14 10H7a7 7 0 007 7M34 10h7a7 7 0 01-7 7" stroke={c.yellowDark} strokeWidth="3" fill="none" />
      <rect x="21" y="27" width="6" height="8" fill={c.yellowDark} /><rect x="14" y="35" width="20" height="6" rx="2" fill={c.yellowDark} />
    </>)
    case 'lock': return (<>
      <rect x="10" y="20" width="28" height="22" rx="5" fill={c.grey} /><path d="M16 20v-5a8 8 0 0116 0v5" stroke={c.greyLight} strokeWidth="4" fill="none" /><circle cx="24" cy="31" r="3" fill={c.white} />
    </>)
  }
}
