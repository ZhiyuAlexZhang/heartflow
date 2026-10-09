import type { CSSProperties } from 'react'
const cx = (...xs: Array<string | false | null | undefined>) => xs.filter(Boolean).join(' ')

// Scene pieces that make outlined, pastel character art sit on the page instead of floating:
// a Sticker puts a character on a tinted ground; Sky scatters flat stars, clouds and moons in the
// unit color behind a path.

const TONE: Record<string, string> = {
  u1: 'var(--color-u1)', u2: 'var(--color-u2)', u3: 'var(--color-u3)', u4: 'var(--color-u4)', u5: 'var(--color-u5)', u6: 'var(--color-u6)',
  brand: 'var(--color-brand)', warm: '#FFB36B',
}

export function Sticker({ src, size = 140, tone = 'u3', className, style, shape = 'blob' }:
  { src: string; size?: number; tone?: string; className?: string; style?: CSSProperties; shape?: 'blob' | 'circle' | 'square' }) {
  const c = TONE[tone] ?? tone
  const radius = shape === 'circle' ? '999px' : shape === 'square' ? '24px' : '46% 54% 52% 48% / 54% 46% 54% 46%'
  return (
    <span className={cx('relative inline-grid place-items-center shrink-0', className)} style={{ width: size, height: size, ...style }} aria-hidden="true">
      <span className="absolute inset-0" style={{ background: `color-mix(in srgb, ${c} 18%, white)`, borderRadius: radius }} />
      <span className="absolute left-[12%] right-[12%] bottom-[8%] h-[10%] rounded-full" style={{ background: `color-mix(in srgb, ${c} 28%, white)` }} />
      <img src={src} alt="" className="relative object-contain" style={{ width: size * 0.78, height: size * 0.78 }} />
    </span>
  )
}

/** Deterministic scatter of pale sky shapes. Positioned absolutely; parent must be relative. */
export function Sky({ seed = 0, density = 10 }: { seed?: number; density?: number }) {
  const items = Array.from({ length: density }, (_, i) => {
    const r = rand(seed * 97 + i * 13)
    const kind = i % 3 === 0 ? 'cloud' : i % 3 === 1 ? 'star' : 'dot'
    return { kind, x: 4 + ((r * 7919) % 92), y: 6 + ((r * 104729) % 88), s: 0.6 + ((r * 31) % 10) / 10, rot: (r * 360) % 360 }
  })
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
      {items.map((it, i) => (
        <svg key={i} x={`${it.x}%`} y={`${it.y}%`} overflow="visible">
          {it.kind === 'cloud' && <g transform={`scale(${it.s})`}><ellipse cx="0" cy="0" rx="24" ry="10" fill="var(--u)" opacity="0.10" /><ellipse cx="-8" cy="-5" rx="12" ry="9" fill="var(--u)" opacity="0.10" /><ellipse cx="8" cy="-4" rx="10" ry="8" fill="var(--u)" opacity="0.10" /></g>}
          {it.kind === 'star' && <path transform={`scale(${it.s}) rotate(${it.rot})`} d="M0 -8 L2.3 -2.3 L8 -2.3 L3.5 1.2 L5 7 L0 3.6 L-5 7 L-3.5 1.2 L-8 -2.3 L-2.3 -2.3 Z" fill="var(--u)" opacity="0.2" />}
          {it.kind === 'dot' && <circle r={4 * it.s} fill="var(--u)" opacity="0.14" />}
        </svg>
      ))}
    </svg>
  )
}
function rand(n: number) { const x = Math.sin(n + 1) * 10000; return x - Math.floor(x) }
