import type { CSSProperties } from 'react'
const cx = (...xs: Array<string | false | null | undefined>) => xs.filter(Boolean).join(' ')

/** Xing's art on a pale blue ground. The art is never cropped and never sits on saturated color. */
export function Sticker({ src, size = 140, className, style, shape = 'square' }:
  { src: string; size?: number; tone?: string; className?: string; style?: CSSProperties; shape?: 'blob' | 'circle' | 'square' }) {
  return (
    <span className={cx('relative inline-grid place-items-center shrink-0 bg-blue-50', className)} style={{ width: size, height: size, borderRadius: shape === 'circle' ? 999 : Math.min(24, size * 0.2), ...style }} aria-hidden="true">
      <img src={src} alt="" className="object-contain" style={{ width: size * 0.78, height: size * 0.78 }} />
    </span>
  )
}

/** v0.5 scattered clouds and stars behind a path. Decoration with no meaning; v0.7 draws nothing. */
export function Sky(_: { seed?: number; density?: number }) { return null }
