import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button, Icon, Segmented, cx, type IconName } from '@/design'
import { LEVELS, hubCues, maps, missingCues, themeCues, type Level, type ThemeMap } from '@/content/maps'

// Home: the curriculum. One level at a time; each theme is a unit with its cover, what it teaches,
// and a track of its characters in the order Xing introduces them. Order here is real (the teaching
// order across weeks). Inside class, order is free: that is the mind map's job.

const LEVEL_KEY = 'hf.level'
const LAST_THEME = 'hf.lastTheme'
const read = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }

type Stop =
  | { kind: 'icon'; key: string; label: string; icon: IconName; to: string; missing?: number }
  | { kind: 'art'; key: string; label: string; art?: string; fill?: boolean; glyph?: string; to: string; missing?: number }

function stopsFor(t: ThemeMap): Stop[] {
  const base = `/t/${t.id}`
  const out: Stop[] = []
  if (t.tray.song?.length) out.push({ kind: 'icon', key: 'song', label: '主题歌', icon: 'mic', to: `${base}?tray=song` })
  t.pages.forEach((p, pi) => {
    const many = p.hubs.length > 1
    p.hubs.slice(0, many ? undefined : 1).forEach((h, hi) => out.push({
      kind: 'art', key: `${p.id}:${h.id}`, label: many ? h.name : p.title, art: h.art, fill: h.fill, glyph: h.glyph,
      to: `${base}?page=${pi}${many ? `&hub=${hi}` : ''}`, missing: (many ? hubCues(h) : p.hubs.flatMap(hubCues)).filter(c => !c.file).length,
    }))
  })
  if (t.tray.assess?.length) out.push({ kind: 'icon', key: 'assess', label: '听辨', icon: 'headphones', to: `${base}?tray=assess`, missing: t.tray.assess.filter(c => !c.file).length })
  return out
}

const ready = (t: ThemeMap) => themeCues(t).filter(c => c.file).length

export default function Path() {
  const [params, setParams] = useSearchParams()
  const level: Level = (params.get('level') ?? read(LEVEL_KEY)) === 'L3' ? 'L3' : 'L2'
  useEffect(() => { try { localStorage.setItem(LEVEL_KEY, level) } catch { /* private mode */ } }, [level])
  const themes = maps.level(level)
  const last = maps.get(read(LAST_THEME) ?? '')
  const focus = last && last.level === level ? last : themes[0]
  const missing = themes.map(t => ({ t, cues: missingCues(t) })).filter(m => m.cues.length)
  const info = LEVELS.find(l => l.id === level)!

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 mb-7">
        <div>
          <h1>课程</h1>
          <p className="text-(--text-2) mt-1 tnum">{info.name}（{info.sub}）：{themes.length} 个主题，{themes.reduce((n, t) => n + ready(t), 0)} 段音乐</p>
        </div>
        <Segmented label="级别" value={level} onChange={l => setParams({ level: l }, { replace: true })} options={LEVELS.map(l => ({ id: l.id, label: l.name, sub: l.sub }))} />
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_304px] lg:gap-8 items-start">
        <div className="min-w-0 space-y-5">
          {themes.map((t, ti) => <Unit key={t.id} t={t} index={ti} current={t.id === focus?.id} />)}
        </div>

        <aside className="mt-8 lg:mt-0 space-y-5 lg:sticky lg:top-9">
          {focus && <Resume t={focus} fresh={!last || last.level !== level} />}
          {missing.length > 0 && (
            <section className="card p-5">
              <h3>待补的音乐</h3>
              <p className="text-[13px] text-(--text-2) mt-1 mb-4">放进素材文件夹并导入后，按钮会亮起来。</p>
              <ul className="space-y-4">
                {missing.map(({ t, cues }) => (
                  <li key={t.id}>
                    <div className="flex items-baseline justify-between gap-3 text-[13px] font-bold text-(--text-2) mb-1.5"><span>{t.title}</span><span className="tnum">{cues.length} 段</span></div>
                    <div className="flex flex-wrap gap-1.5">
                      {cues.slice(0, 6).map(c => <span key={c.id} className="h-7 px-2.5 rounded-[8px] border-2 border-dashed border-(--line-dark) text-[13px] font-bold text-(--text-2) inline-flex items-center">{c.name}</span>)}
                      {cues.length > 6 && <span className="h-7 px-1 text-[13px] font-bold text-(--text-3) inline-flex items-center">还有 {cues.length - 6} 段</span>}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </>
  )
}

function Unit({ t, index, current }: { t: ThemeMap; index: number; current: boolean }) {
  const stops = stopsFor(t)
  const missing = missingCues(t).length
  return (
    <section className={cx('unit', current && 'is-current')} aria-label={t.title}>
      <div className="unit-head">
        {t.cover && <img src={t.cover} alt="" className="unit-cover hidden sm:block" />}
        <div className="min-w-0 flex-1">
          <div className={cx('text-[13px] font-bold tnum', current ? 'text-white/85' : 'text-(--text-2)')}>主题 {index + 1}　{t.en}</div>
          <h2 className="text-[22px] mt-0.5 truncate">{t.title}</h2>
          <div className={cx('text-[14px] font-semibold mt-0.5 truncate', current ? 'text-white/90' : 'text-(--text-2)')}>{t.goal}</div>
        </div>
        <div className="shrink-0 flex flex-col items-end gap-2">
          <Link to={`/t/${t.id}`} tabIndex={-1}><Button variant={current ? 'onBrand' : 'secondary'} icon="play">上课</Button></Link>
          <span className={cx('text-[12px] font-bold tnum', current ? 'text-white/85' : 'text-(--text-3)')}>{ready(t)} 段音乐{missing > 0 && `，待补 ${missing}`}</span>
        </div>
      </div>
      <ol className="track">
        {stops.map(s => (
          <li key={s.key}>
            <Link to={s.to} aria-label={s.label} className={cx('disc', s.kind === 'icon' && 'is-solid')}>
              {s.kind === 'icon' ? <Icon name={s.icon} size={30} strokeWidth={2.25} />
                : s.art ? <img src={s.art} alt="" className={cx(s.fill && 'is-fill')} draggable={false} />
                  : <span className="font-black text-[15px] text-brand-ink tracking-[0.04em]">{s.glyph}</span>}
            </Link>
            <div className="text-center px-1">
              <div className="text-[13px] font-extrabold leading-tight text-(--text)">{s.label}</div>
              {!!s.missing && <div className="text-[12px] font-bold text-(--text-3) mt-0.5">待补 {s.missing}</div>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** The class the teacher is most likely to open next: the last theme taught, or the first of the level. */
function Resume({ t, fresh }: { t: ThemeMap; fresh: boolean }) {
  const hubs = t.pages.flatMap(p => p.hubs)
  return (
    <section className="card overflow-hidden">
      {t.cover && <img src={t.cover} alt="" className="w-full aspect-[16/9] object-cover border-b-2 border-(--line)" />}
      <div className="p-5">
        <div className="label">{fresh ? '从这里开始' : '上次上到这里'}</div>
        <div className="font-extrabold text-[20px] leading-snug mt-1">{t.title}</div>
        <div className="text-(--text-2) text-[14px] tnum mt-0.5">{t.pages.length > 1 ? `${t.pages.length} 个页面，` : ''}{hubs.length} 个角色，{ready(t)} 段音乐</div>
        <Link to={`/t/${t.id}`} className="block mt-4" tabIndex={-1}><Button variant="primary" size="lg" className="w-full">{fresh ? '开始上课' : '继续上课'}</Button></Link>
      </div>
    </section>
  )
}
