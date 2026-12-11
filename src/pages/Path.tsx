import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button, Tabs, cx } from '@/design'
import { LEVELS, maps, missingCues, themeCues, type Level, type ThemeMap } from '@/content/maps'

// Home: the curriculum, as one table. A row per theme, in teaching order, with the same three
// columns on every row (theme, what is in it, 上课), so everything lines up down the page. The rail
// on the right holds the class to open next and what is still to be recorded.
// Inside class, order is free: that is the mind map's job.

const LEVEL_KEY = 'hf.level'
const LAST_THEME = 'hf.lastTheme'
const read = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }

// The circles in a row are the theme's characters, in the order Xing introduces them, and nothing
// else. 主题歌 and 听辨 are not characters: they live in the class screen's bottom bar.
type Stop = { key: string; label: string; art?: string; fill?: boolean; glyph?: string; to: string }

function stopsFor(t: ThemeMap): Stop[] {
  const base = `/t/${t.id}`
  return t.pages.flatMap((p, pi) => {
    const many = p.hubs.length > 1
    return p.hubs.slice(0, many ? undefined : 1).map((h, hi) => ({
      key: `${p.id}:${h.id}`, label: many ? h.name : p.short ?? p.title, art: h.art, fill: h.fill, glyph: h.glyph,
      to: `${base}?page=${pi}${many ? `&hub=${hi}` : ''}`,
    }))
  })
}

const ready = (t: ThemeMap) => themeCues(t).filter(c => c.file).length

export default function Path() {
  const [params, setParams] = useSearchParams()
  const level: Level = (params.get('level') ?? read(LEVEL_KEY)) === 'L3' ? 'L3' : 'L2'
  useEffect(() => { try { localStorage.setItem(LEVEL_KEY, level) } catch { /* private mode */ } }, [level])
  const themes = maps.level(level)
  const last = maps.get(read(LAST_THEME) ?? '')
  const taught = last && last.level === level ? last : undefined
  const focus = taught ?? themes[0]
  const missing = themes.map(t => ({ t, cues: missingCues(t) })).filter(m => m.cues.length)

  return (
    <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_312px] xl:-my-9 xl:-mr-8 xl:min-h-dvh">
      <div className="min-w-0 xl:py-9 xl:pr-8">
        <div className="max-w-[880px]">
          <h1>课程</h1>
          <Tabs className="mt-4" label="级别" value={level} onChange={l => setParams({ level: l }, { replace: true })} options={LEVELS.map(l => ({ id: l.id, label: l.name, sub: l.sub }))} />

          {/* iPad and narrower: no rail. The class to open next sits above the table instead. */}
          {focus && <div className="xl:hidden mt-5"><Resume t={focus} fresh={!taught} inline /></div>}

          <div className="flex items-baseline justify-between gap-4 mt-6 mb-3">
            <h2 className="text-[20px] tnum">{themes.length} 个主题</h2>
            <span className="text-[13px] font-bold text-(--text-2) tnum">{themes.reduce((n, t) => n + ready(t), 0)} 段音乐</span>
          </div>

          <div className="tbl">
            <div className="tbl-row tbl-head"><span>主题</span><span className="pl-1.5">角色</span></div>
            {themes.map(t => <Row key={t.id} t={t} taught={t.id === taught?.id} />)}
          </div>
        </div>
      </div>

      {/* The rail is a laptop extra. 待补 is a note for whoever prepares the materials, not for class. */}
      <aside className="hidden xl:block border-l-2 border-(--line) px-5 py-9 space-y-8">
        {focus && <Resume t={focus} fresh={!taught} />}
        {missing.length > 0 && (
          <section>
            <h3 className="mb-3">待补的音乐</h3>
            <div className="tbl">
              {missing.map(({ t, cues }) => (
                <div key={t.id} className="px-4 py-3 [&+&]:border-t-2 [&+&]:border-(--line)">
                  <div className="flex items-baseline justify-between gap-3"><span className="font-bold text-[15px]">{t.title}</span><span className="text-[13px] font-bold text-(--text-2) tnum shrink-0">{cues.length} 段</span></div>
                  <div className="text-[13px] text-(--text-2) mt-0.5 line-clamp-2">{cues.map(c => c.name).join('、')}</div>
                </div>
              ))}
            </div>
            <p className="text-[13px] text-(--text-2) mt-3">录音放进素材文件夹并导入后，按钮会亮起来。</p>
          </section>
        )}
      </aside>
    </div>
  )
}

function Row({ t, taught }: { t: ThemeMap; taught: boolean }) {
  return (
    <div className="tbl-row">
      <Link to={`/t/${t.id}`} className="row-link flex items-center gap-4 min-w-0 text-(--text) font-[inherit]" aria-label={`${t.title}，上课`}>
        {t.cover ? <img src={t.cover} alt="" className="thumb" /> : <span className="thumb" />}
        <span className="min-w-0">
          <span className="block font-extrabold text-[17px] leading-snug truncate">{t.title}</span>
          <span className="block text-[13px] font-medium text-(--text-2) truncate mt-0.5" title={t.goal}>
            {taught && <span className="font-extrabold text-brand-ink">上次上到这里 · </span>}{t.goal}
          </span>
        </span>
      </Link>

      <div className="dots">
        {stopsFor(t).map(s => (
          <Link key={s.key} to={s.to} title={s.label} className="dot">
            <span>
              {s.art ? <img src={s.art} alt="" className={cx(s.fill && 'is-fill')} draggable={false} />
                : <span className="font-black text-[11px] text-brand-ink">{s.glyph}</span>}
            </span>
            <span>{s.label}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}

/** The class the teacher is most likely to open next: the last theme taught, or the first of the level. */
function Resume({ t, fresh, inline }: { t: ThemeMap; fresh: boolean; inline?: boolean }) {
  const hubs = t.pages.flatMap(p => p.hubs)
  const about = (
    <div className="flex items-center gap-3 min-w-0 flex-1">
      {t.cover && <img src={t.cover} alt="" className={cx('thumb', inline && 'is-sm')} />}
      <div className="min-w-0">
        {inline && <div className="text-[12px] font-bold text-(--text-2)">{fresh ? '从这里开始' : '上次上到这里'}</div>}
        <div className="font-extrabold text-[17px] leading-snug truncate">{t.title}</div>
        {!inline && <div className="text-[13px] text-(--text-2) tnum">{hubs.length} 个角色，{ready(t)} 段音乐</div>}
      </div>
    </div>
  )
  const go = (wide: boolean) => <Link to={`/t/${t.id}`} className={wide ? 'block mt-4' : 'shrink-0'} tabIndex={-1}><Button variant="primary" className={wide ? 'w-full' : ''}>{fresh ? '开始上课' : '继续上课'}</Button></Link>
  if (inline) return <div className="tbl px-4 py-3 flex items-center gap-4">{about}{go(false)}</div>
  return (
    <section>
      <h3 className="mb-3">{fresh ? '从这里开始' : '继续上课'}</h3>
      <div className="tbl p-4">{about}{go(true)}</div>
    </section>
  )
}
