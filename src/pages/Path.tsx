import { useEffect, type CSSProperties } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Button, Icon, cx } from '@/design'
import { Flat, type FlatName } from '@/design/Flat'
import { Sky, Sticker } from '@/design/Scene'
import { content } from '@/content'
import { LEVELS, hubCues, maps, missingCues, themeCues, type Level, type ThemeMap } from '@/content/maps'

// Home, v0.6: the curriculum as a path. One level at a time; each theme is a unit band, its nodes are
// the theme's characters in the order Xing introduces them, ending in 听辨. Order here is real (it is
// the teaching order across weeks). Inside class, order is free: that is the mind map's job.

const LEVEL_KEY = 'hf.level'
const LAST_THEME = 'hf.lastTheme'
const read = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }

type PathNode =
  | { kind: 'icon'; key: string; label: string; icon: FlatName; to: string; missing?: number }
  | { kind: 'art'; key: string; label: string; art?: string; glyph?: string; color: string; to: string; missing?: number }

function nodesFor(t: ThemeMap): PathNode[] {
  const base = `/t/${t.id}`
  const out: PathNode[] = []
  if (t.tray.song?.length) out.push({ kind: 'icon', key: 'song', label: '主题歌', icon: 'mic', to: `${base}?tray=song` })
  t.pages.forEach((p, pi) => {
    if (p.hubs.length > 1) p.hubs.forEach((h, hi) => out.push({ kind: 'art', key: `${p.id}:${h.id}`, label: h.name, art: h.art, glyph: h.glyph, color: h.color, to: `${base}?page=${pi}&hub=${hi}`, missing: hubCues(h).filter(c => !c.file).length }))
    else {
      const h = p.hubs[0]
      out.push({ kind: 'art', key: p.id, label: p.title, art: h.art, glyph: h.glyph, color: h.color, to: `${base}?page=${pi}`, missing: hubCues(h).filter(c => !c.file).length })
    }
  })
  if (t.tray.assess?.length) out.push({ kind: 'icon', key: 'assess', label: '听辨', icon: 'trophy', to: `${base}?tray=assess`, missing: t.tray.assess.filter(c => !c.file).length })
  return out
}

export default function Path() {
  const [params, setParams] = useSearchParams()
  const nav = useNavigate()
  const level: Level = (params.get('level') ?? read(LEVEL_KEY)) === 'L3' ? 'L3' : 'L2'
  useEffect(() => { try { localStorage.setItem(LEVEL_KEY, level) } catch { /* ignore */ } }, [level])
  const themes = maps.level(level)
  const last = maps.get(read(LAST_THEME) ?? '')
  const focus = last && last.level === level ? last : themes[0]
  const missing = themes.flatMap(t => missingCues(t).map(c => ({ t, c })))

  return (
    <div className="lg:grid lg:grid-cols-[1fr_368px] lg:gap-12 items-start">
      <div className="min-w-0 max-w-[600px] mx-auto lg:mx-0">
        <div className="grid grid-cols-2 gap-3 mb-8" role="tablist" aria-label="级别">
          {LEVELS.map(l => {
            const on = l.id === level
            return (
              <button key={l.id} role="tab" aria-selected={on} onClick={() => setParams({ level: l.id }, { replace: true })}
                style={{ '--edge': on ? 'var(--color-brand-soft2)' : 'var(--line)' } as CSSProperties}
                className={cx('btn2d h-[72px] rounded-[18px] border-2 flex flex-col items-center justify-center', on ? 'bg-brand-soft border-brand-soft2 text-brand' : 'bg-white border-(--line) text-(--text-2)')}>
                <span className="font-display font-bold text-[22px] leading-tight">{l.name}</span>
                <span className={cx('text-[13px] font-bold', on ? 'text-brand/70' : 'text-(--text-3)')}>{l.sub}</span>
              </button>
            )
          })}
        </div>

        {themes.map((t, ti) => <Unit key={t.id} t={t} index={ti} current={t.id === focus?.id} onStart={() => nav(`/t/${t.id}`)} />)}
      </div>

      <aside className="hidden lg:block space-y-4 sticky top-12">
        {focus && <FocusCard t={focus} />}
        {missing.length > 0 && (
          <section className="card p-5">
            <div className="flex items-center gap-3 mb-1"><Flat name="clock" size={32} /><h3>待补的音乐</h3></div>
            <p className="text-[13px] text-(--text-3) mb-3">做好放进素材文件夹，导入后按钮会亮起来。</p>
            <ul className="space-y-2">
              {missing.map(({ t, c }) => (
                <li key={`${t.id}:${c.id}`} className="flex items-baseline gap-2 text-[15px]">
                  <span className="w-2 h-2 rounded-full shrink-0 translate-y-[-2px]" style={{ background: `var(--color-${t.color})` }} />
                  <span className="text-(--text-2) shrink-0">{t.title}</span><span className="font-bold truncate">{c.name}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section className="card p-5">
          <div className="flex items-center gap-3 mb-3"><Flat name="music" size={32} /><h3>素材</h3></div>
          <Stat label="这一级的音乐" value={themes.reduce((n, t) => n + themeCues(t).filter(c => c.file).length, 0)} />
          <Stat label="律动音乐库" value={content.tracks().length} to="/library/movement" />
        </section>
      </aside>
    </div>
  )
}

function Unit({ t, index, current, onStart }: { t: ThemeMap; index: number; current: boolean; onStart: () => void }) {
  const style = { '--u': `var(--color-${t.color})`, '--u-dark': `var(--color-${t.color}-dark)` } as CSSProperties
  const nodes = nodesFor(t)
  return (
    <section style={style} className={cx(index > 0 && 'mt-8')}>
      <div className="band px-6 py-5 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="text-[13px] font-bold opacity-85">主题 {index + 1} · {t.en}</div>
          <h2 className="text-white text-[26px] mt-0.5">{t.title}</h2>
          <div className="text-[15px] font-semibold opacity-90 mt-0.5 truncate">{t.goal}</div>
        </div>
        <button onClick={onStart} className="shrink-0 h-12 px-5 rounded-[14px] border-2 border-white/60 text-white font-bold text-[15px] inline-flex items-center gap-2 hover:bg-white/10"><Icon name="play" size={18} strokeWidth={2.5} />上课</button>
      </div>
      <ol className="relative flex flex-col items-center gap-12 pt-12 pb-8">
        <Sky seed={index + 3} />
        {nodes.map((n, i) => {
          const offset = [0, -72, -104, -72, 0, 72, 104, 72][i % 8]
          return (
            <li key={n.key} className="relative" style={{ transform: `translateX(${offset}px)` }}>
              {current && i === 0 && <div className="bubble absolute -top-[58px] left-1/2 -translate-x-1/2 whitespace-nowrap text-[15px] animate-bounce" style={{ color: 'var(--u)' }}>开始</div>}
              {n.kind === 'icon'
                ? <Link to={n.to} aria-label={n.label} className={cx('node', current && i === 0 && 'is-current')} style={{ width: 84, height: 84 }}><Flat name={n.icon} size={46} tone="white" /></Link>
                : (
                  <Link to={n.to} aria-label={n.label} className={cx('art-node', current && i === 0 && 'is-current')} style={{ width: 96, height: 96, '--u': `var(--color-${n.color})`, '--u-dark': `var(--color-${n.color}-dark)` } as CSSProperties}>
                    {n.art ? <img src={n.art} alt="" className="w-[74%] h-[74%] object-contain" draggable={false} /> : <span className="font-display font-bold text-[19px]" style={{ color: 'var(--u)' }}>{n.glyph}</span>}
                  </Link>
                )}
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 text-center whitespace-nowrap">
                <div className="text-[15px] font-bold text-(--text)">{n.label}</div>
                {!!n.missing && <div className="text-[12px] font-bold text-(--text-3)">待补 {n.missing}</div>}
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function FocusCard({ t }: { t: ThemeMap }) {
  const hubs = t.pages.flatMap(p => p.hubs)
  const cues = themeCues(t)
  return (
    <section className="card p-5">
      <div className="label mb-2">{LEVELS.find(l => l.id === t.level)!.name} · 下一节课</div>
      <div className="flex items-center gap-2 mb-3">
        {hubs.slice(0, 4).map(h => h.art ? <Sticker key={h.id} src={h.art} size={64} tone={h.color} shape="circle" /> : null)}
      </div>
      <div className="font-bold text-[19px] leading-snug">{t.title}</div>
      <div className="text-(--text-2) text-[15px] tnum">{t.pages.length > 1 ? `${t.pages.length} 个页面 · ` : ''}{hubs.length} 个中心 · {cues.filter(c => c.file).length} 段音乐</div>
      <Link to={`/t/${t.id}`} className="block mt-4"><Button variant="primary" className="w-full">开始上课</Button></Link>
    </section>
  )
}

function Stat({ label, value, to }: { label: string; value: number; to?: string }) {
  const inner = (
    <>
      <span className="text-[15px] text-(--text)">{label}</span>
      <span className="inline-flex items-center gap-1 tnum font-bold text-[17px] text-brand">{value}{to && <Icon name="chevronRight" size={16} strokeWidth={3} />}</span>
    </>
  )
  return to ? <Link to={to} className="flex items-center justify-between py-1.5 hover:no-underline">{inner}</Link> : <div className="flex items-center justify-between py-1.5">{inner}</div>
}
