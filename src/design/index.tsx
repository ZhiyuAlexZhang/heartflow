import { type ButtonHTMLAttributes, type CSSProperties, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes, useEffect, useState, createContext, useContext, useCallback, useMemo, useRef } from 'react'
import type { BarCell, Objective } from '@/content'
import { Icon, type IconName } from './Icon'

export { Icon } from './Icon'
export type { IconName } from './Icon'

export const cx = (...xs: Array<string | false | null | undefined>) => xs.filter(Boolean).join(' ')

/* ---------------------------------------------------------------- Button */
type Variant = 'primary' | 'secondary' | 'success' | 'danger' | 'ghost'
type Size = 'sm' | 'md' | 'lg' | 'xl'
const VARIANT: Record<Variant, { cls: string; edge: string; d3: boolean }> = {
  primary: { cls: 'bg-brand text-white hover:bg-brand-hover', edge: 'var(--color-brand-dark)', d3: true },
  success: { cls: 'bg-green text-white', edge: 'var(--color-green-dark)', d3: true },
  danger: { cls: 'bg-red text-white', edge: 'var(--color-red-dark)', d3: true },
  secondary: { cls: 'bg-white text-brand border-2 border-(--line)', edge: 'var(--line)', d3: false },
  ghost: { cls: 'bg-transparent text-(--text-3) hover:bg-(--surface-2) hover:text-(--text-2)', edge: 'transparent', d3: false },
}
const SIZE: Record<Size, string> = {
  sm: 'h-10 px-4 text-[13px] gap-1.5 rounded-[12px]',
  md: 'h-[50px] px-6 text-[15px] gap-2 rounded-[16px]',
  lg: 'h-14 px-7 text-[15px] gap-2.5 rounded-[16px]',
  xl: 'h-14 px-8 text-[17px] gap-3 rounded-[16px]',
}
export function Button({ variant = 'secondary', size = 'md', icon, children, className, style, ...rest }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; icon?: IconName }) {
  const v = VARIANT[variant]
  return (
    <button style={{ '--edge': v.edge, ...style } as CSSProperties}
      className={cx(v.d3 ? 'btn3d' : variant === 'secondary' ? 'btn2d' : '', 'inline-flex items-center justify-center font-bold whitespace-nowrap select-none disabled:cursor-not-allowed', v.cls, SIZE[size], !children && 'aspect-square px-0',
        variant !== 'ghost' && 'disabled:bg-(--line) disabled:text-(--text-3) disabled:border-transparent', className)} {...rest}>
      {icon && <Icon name={icon} size={size === 'sm' ? 18 : 22} strokeWidth={2.5} />}
      {children}
    </button>
  )
}

/* ---------------------------------------------------------------- Chip */
// Chips are neutral. A category can carry a 6px dot; the fill never changes.
export type Hue = NonNullable<Objective['color']>
export const hueVar: Record<Hue, string> = { rose: '#F2994A', violet: '#9B6DD6', jade: '#5BB318', moon: '#F5C400', lilac: '#0EA5E9' }

export function Chip({ color, children, onClick, active, className, dot }:
  { color?: Objective['color']; children: ReactNode; onClick?: () => void; active?: boolean; stage?: boolean; className?: string; solid?: boolean; dot?: boolean }) {
  const base = cx('inline-flex items-center gap-2 h-8 px-3 rounded-full text-[13px] font-bold leading-none whitespace-nowrap border-2', className)
  const d = dot && color ? <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: hueVar[color] }} /> : null
  if (!onClick) return <span className={cx(base, 'bg-white border-(--line) text-(--text-2)')}>{d}{children}</span>
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={cx(base, 'transition-colors', active ? 'bg-brand-soft border-brand-soft2 text-brand' : 'bg-white text-(--text-2) border-(--line) hover:bg-(--surface-2)')}>
      {d}{children}
    </button>
  )
}
export function ObjectiveChip({ o, onClick, active }: { o: Objective; onClick?: () => void; active?: boolean; stage?: boolean }) {
  return <Chip color={o.color} dot onClick={onClick} active={active}>{o.short.zh}</Chip>
}

/* ---------------------------------------------------------------- Pulse (notation + brand motif) */
export function Pulse({ bars, size, live, beatMs, color, className }:
  { bars: BarCell[]; size?: 'sm' | 'lg'; live?: boolean; beatMs?: number; color?: string; className?: string }) {
  const style = { '--cell': color, '--beat': beatMs ? `${beatMs}ms` : undefined } as CSSProperties
  return (
    <span className={cx('pulse', size, live && 'is-live', className)} style={style} aria-label={bars.map(b => ({ l: '长', m: '一拍', s: '短' })[b]).join(' ')}>
      {bars.map((b, i) => <i key={i} className={b} />)}
    </span>
  )
}

export function Wordmark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg'; stage?: boolean }) {
  const px = size === 'lg' ? 32 : size === 'sm' ? 17 : 19
  return (
    <span className="inline-flex items-baseline gap-[0.3em] select-none whitespace-nowrap font-display text-brand leading-none" style={{ fontSize: px }}>
      <span className="font-bold">HeartFlow</span>
      <span className="font-normal">for Teachers</span>
    </span>
  )
}

/* ---------------------------------------------------------------- Fields */
export function Field({ label, hint, children }: { label?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      {label && <span className="block label mb-1.5">{label}</span>}
      {children}
      {hint && <span className="block text-[13px] text-(--text-3) mt-1">{hint}</span>}
    </label>
  )
}
const INPUT = 'w-full bg-(--surface-2) border-2 border-(--line) rounded-[14px] px-4 py-2.5 focus:border-brand-soft2 focus:bg-white focus:shadow-none transition-colors'
export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cx(INPUT, 'h-12', props.className)} />
}
export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cx(INPUT, 'min-h-24 resize-y leading-relaxed', props.className)} />
}
export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string; stage?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="inline-flex items-center gap-2.5 text-[15px]">
      <span className={cx('relative inline-block w-14 h-8 rounded-full transition-colors', checked ? 'bg-brand' : 'bg-(--line)')}>
        <span className={cx('absolute top-1 left-1 w-6 h-6 rounded-full bg-white shadow-[0_2px_0_rgba(0,0,0,0.12)] transition-transform', checked && 'translate-x-6')} />
      </span>
      {label && <span className="text-(--text-2)">{label}</span>}
    </button>
  )
}

/* ---------------------------------------------------------------- Stepper */
export function Stepper({ value, onChange, min = 1, max = 60, step = 1, suffix }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; suffix?: string }) {
  return (
    <span className="inline-flex items-center border-2 border-(--line) rounded-[14px] h-[50px] overflow-hidden bg-white text-(--text)">
      <button type="button" className="h-full px-3 text-brand hover:bg-(--surface-2)" onClick={() => onChange(Math.max(min, value - step))} aria-label="减少"><Icon name="minus" size={18} strokeWidth={3} /></button>
      <span className="tnum min-w-16 text-center font-bold text-[19px]">{value}{suffix && <span className="text-(--text-3) text-[13px] ml-0.5">{suffix}</span>}</span>
      <button type="button" className="h-full px-3 text-brand hover:bg-(--surface-2)" onClick={() => onChange(Math.min(max, value + step))} aria-label="增加"><Icon name="plus" size={18} strokeWidth={3} /></button>
    </span>
  )
}

/* ---------------------------------------------------------------- Sheet */
export function Sheet({ open, onClose, title, children, side = 'right', width = 440 }:
  { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; side?: 'right' | 'left' | 'bottom'; width?: number }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  const pos = side === 'bottom' ? 'inset-x-0 bottom-0 max-h-[88vh] rounded-t-[24px] border-t-2' : side === 'left' ? 'inset-y-0 left-0 border-r-2' : 'inset-y-0 right-0 border-l-2'
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className={cx('absolute bg-white text-(--text) border-(--line) flex flex-col', pos)} style={side === 'bottom' ? undefined : { width: `min(${width}px, 94vw)` }}>
        <div className="flex items-center justify-between gap-3 px-6 h-16 border-b-2 border-(--line) shrink-0">
          <div className="font-bold text-[19px] truncate">{title}</div>
          <button onClick={onClose} aria-label="关闭" className="w-12 h-12 rounded-full grid place-items-center text-(--text-3) hover:bg-(--surface-2)"><Icon name="x" strokeWidth={2.5} /></button>
        </div>
        <div className="overflow-auto scroll-thin p-6 min-h-0">{children}</div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- Empty state */
export function Empty({ title, body, action, art = 'img/yutu-kan.png' }: { icon?: IconName; title: string; body?: string; action?: ReactNode; art?: string }) {
  return (
    <div className="py-10 text-center">
      <img src={art} alt="" className="mx-auto h-[200px] mb-6" />
      <div className="font-bold text-[19px]">{title}</div>
      {body && <p className="text-(--text-2) mt-1.5 max-w-md mx-auto">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

/* ---------------------------------------------------------------- Toast */
const ToastCtx = createContext<(msg: string) => void>(() => {})
export const useToast = () => useContext(ToastCtx)
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null)
  const timer = useRef<number | null>(null)
  const show = useCallback((m: string) => {
    setMsg(m); if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMsg(null), 2400)
  }, [])
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div aria-live="polite" className={cx('pointer-events-none fixed left-1/2 -translate-x-1/2 bottom-6 z-[60] transition-all', msg ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2')}>
        {msg && <div className="bg-ink text-white px-5 py-3 rounded-[14px] text-[15px] font-bold">{msg}</div>}
      </div>
    </ToastCtx.Provider>
  )
}

/* ---------------------------------------------------------------- Progress bar */
export function Bar({ value, fill, className }: { value: number; fill?: string; className?: string }) {
  return <div className={cx('bar', className)} style={{ '--fill': fill } as CSSProperties}><span style={{ width: `${Math.max(0, Math.min(100, value * 100))}%` }} /></div>
}
/** One-color bar split into sections by 2px white gaps; `filled` is a 0..1 fraction of the whole. */
export function SectionBar({ parts, filled = 1, fill, className }: { parts: number[]; filled?: number; fill?: string; className?: string }) {
  const total = Math.max(1, parts.reduce((a, b) => a + b, 0))
  let acc = 0
  return (
    <div className={cx('flex h-4 gap-0.5', className)}>
      {parts.map((p, i) => {
        const start = acc / total; acc += p; const end = acc / total
        const f = Math.max(0, Math.min(1, (filled - start) / (end - start)))
        return <span key={i} className="bar first:rounded-l-lg last:rounded-r-lg rounded-none" style={{ flex: p, '--fill': fill } as CSSProperties}><span style={{ width: `${f * 100}%` }} /></span>
      })}
    </div>
  )
}

/* ---------------------------------------------------------------- Clock */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), intervalMs); return () => window.clearInterval(t) }, [intervalMs])
  return now
}
export const mmss = (sec: number) => {
  const s = Math.max(0, Math.round(sec)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/* ---------------------------------------------------------------- Page heading */
export function PageTitle({ title, sub, actions }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
      <div>
        <h1>{title}</h1>
        {sub && <p className="text-(--text-2) mt-1.5">{sub}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}

export function useMediaQuery(q: string) {
  const mq = useMemo(() => (typeof window !== 'undefined' ? window.matchMedia(q) : null), [q])
  const [m, setM] = useState(mq?.matches ?? false)
  useEffect(() => { if (!mq) return; const h = () => setM(mq.matches); mq.addEventListener('change', h); return () => mq.removeEventListener('change', h) }, [mq])
  return m
}
