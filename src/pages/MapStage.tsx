import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Button, Icon, Segmented, Sheet, Toggle, cx, mmss, useMediaQuery, useNow, type IconName } from '@/design'
import { content } from '@/content'
import { LEVELS, TRAY_KEYS, TRAY_LABEL, cueId, decodeFiles, hubCues, maps, themeCues, type Cue, type Hub, type MapPage, type ThemeMap, type Tray, type Visual } from '@/content/maps'
import { getEngine, useEngineState } from '@/audio/useEngine'
import { StoryDrawer, Whiteboard, type Stroke } from './Stage'
import { TempoPanel, TrackList } from './Movement'

// Class mode: the Musical Mind Map. Xing's rule from every 清单 doc: not lesson steps. The
// teacher sees the characters of the page, picks one, and its music sits around it; anything can be
// played in any order. Theme-wide music (主题歌 / 伴奏 / 完整活动 / 旁白 / 听辨) lives in the footer tray so it
// is reachable from every page.
//
// One hue: every character is drawn in brand blue, and the only filled blue thing on the stage is
// what is playing right now. Gold marks 重点. The characters themselves carry the color.
//
// Keys (and a Bluetooth clicker): Space / B / . pause and resume; ← → step through the music of the
// current character; [ ] switch character (or page); 1–9 pick a character; Esc closes overlays.

const LAST_THEME = 'hf.lastTheme'

export default function MapStage() {
  const { themeId } = useParams()
  const theme = themeId ? maps.get(themeId) : undefined
  useEffect(() => { if (theme) try { localStorage.setItem(LAST_THEME, theme.id) } catch { /* private mode */ } }, [theme])
  if (!theme) return <div className="p-10"><p>没有这个主题。<Link to="/">回到课程</Link></p></div>
  return <StageView key={theme.id} theme={theme} />
}

type Drawer = null | 'more' | 'library' | 'board' | 'story'

/** Play a cue the way its kind says. Tapping the live cue again stops it. */
function play(theme: ThemeMap, c: Cue, toggle = true) {
  if (!c.file) return
  const engine = getEngine()
  const id = cueId(theme, c)
  if (c.kind === 'shot') return engine.playFore({ id, file: c.file, kind: 'oneshot' }, { toggle: true })
  // Loops are decoded up front for gapless, instant switching; if decoding hasn't finished yet,
  // stream the file instead of failing.
  if (c.kind === 'loop' && engine.has(c.file)) return engine.playBed({ id, file: c.file, kind: 'loop' }, { toggle })
  engine.playBed({ id, file: c.file, kind: 'media', loop: c.kind === 'loop' }, { toggle })
}

function useLive(theme: ThemeMap, c: Cue) {
  const es = useEngineState()
  const id = cueId(theme, c)
  return es.bedId === id || es.foreId === id
}

/** rAF 0..1 progress of a live cue (bed or fore). */
function useCuePos(live: boolean, kind: Cue['kind']) {
  const [pos, setPos] = useState(0)
  useEffect(() => {
    if (!live) { setPos(0); return }
    const e = getEngine()
    let raf = 0
    const tick = () => { setPos(kind === 'shot' ? e.forePosition() : e.position()); raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [live, kind])
  return pos
}

function StageView({ theme }: { theme: ThemeMap }) {
  const engine = getEngine()
  const es = useEngineState()
  const [params, setParams] = useSearchParams()
  const pageIdx = Math.max(0, Math.min(theme.pages.length - 1, Number(params.get('page') ?? 0) || 0))
  const page = theme.pages[pageIdx]
  const hubIdx = Math.max(0, Math.min(page.hubs.length - 1, Number(params.get('hub') ?? 0) || 0))
  const hub = page.hubs[hubIdx]
  const tray = (params.get('tray') as keyof Tray | null) ?? null
  const [drawer, setDrawer] = useState<Drawer>(null)
  const [visual, setVisual] = useState<Visual | null>(null)
  const strokes = useRef<Stroke[]>([])
  const startedAt = useRef(Date.now())
  const now = useNow(1000)
  const level = LEVELS.find(l => l.id === theme.level)!

  const set = useCallback((patch: Record<string, string | null>) => {
    setParams(p => {
      const n = new URLSearchParams(p)
      for (const [k, v] of Object.entries(patch)) v === null ? n.delete(k) : n.set(k, v)
      return n
    }, { replace: true })
  }, [setParams])
  const goHub = useCallback((i: number) => set({ hub: String(i) }), [set])
  const goPage = useCallback((i: number) => set({ page: String(i), hub: '0' }), [set])

  // Decode this page's loops and signals so switching is instant; stop everything on the way out.
  useEffect(() => { engine.preload(decodeFiles(page)) }, [engine, page])
  useEffect(() => () => engine.stopAll(), [engine])

  // Keyboard and presentation clicker.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {})
  keys.current = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement)?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA') return
    if (e.key === 'Escape') { setVisual(null); setDrawer(null); if (tray) set({ tray: null }); return }
    if (e.key === ' ' || e.key === 'b' || e.key === 'B' || e.key === '.') { e.preventDefault(); engine.togglePause(); return }
    const playable = hubCues(hub).filter(c => c.file)
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault()
      if (!playable.length) return
      const d = e.key === 'ArrowRight' || e.key === 'PageDown' ? 1 : -1
      const cur = playable.findIndex(c => es.bedId === cueId(theme, c) || es.foreId === cueId(theme, c))
      const n = cur < 0 ? (d > 0 ? 0 : playable.length - 1) : (cur + d + playable.length) % playable.length
      play(theme, playable[n], false)
      return
    }
    if (e.key === ']' || e.key === '[') {
      const d = e.key === ']' ? 1 : -1
      if (page.hubs.length > 1) goHub((hubIdx + d + page.hubs.length) % page.hubs.length)
      else if (theme.pages.length > 1) goPage((pageIdx + d + theme.pages.length) % theme.pages.length)
      return
    }
    const digit = Number(e.key)
    if (digit >= 1 && digit <= page.hubs.length) goHub(digit - 1)
  }
  useEffect(() => { const h = (e: KeyboardEvent) => keys.current(e); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h) }, [])

  const elapsed = (now - startedAt.current) / 1000
  const trayKeys = TRAY_KEYS.filter(k => theme.tray[k]?.length)
  const playing = !!(es.bedId || es.foreId)
  const narrow = !useMediaQuery('(min-width: 900px)')

  return (
    <div className="h-full flex flex-col select-none bg-white" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      {/* header: exit, theme, pages, clock */}
      <header className="shrink-0 flex items-center gap-3 px-4 h-[68px] border-b-2 border-(--line)">
        <Link to={`/?level=${theme.level}`} className="w-12 h-12 rounded-[12px] grid place-items-center text-(--text-2) hover:bg-(--surface-2)" aria-label="退出课堂"><Icon name="x" size={24} strokeWidth={2.5} /></Link>
        <div className="min-w-0 shrink">
          <h1 className="text-[20px] leading-tight truncate">{theme.title}</h1>
          <div className="text-[12px] font-bold text-(--text-2) tnum truncate">{level.name}（{level.sub}）</div>
        </div>
        {theme.pages.length > 1 && (
          <div className="flex-1 min-w-0 flex justify-center overflow-x-auto scroll-thin">
            <Segmented label="页面" value={String(pageIdx)} onChange={i => goPage(Number(i))} options={theme.pages.map((p, i) => ({ id: String(i), label: <><span className="tnum opacity-60">{i + 1}</span>{p.title}</> }))} />
          </div>
        )}
        <div className="ml-auto shrink-0 flex items-center gap-2 text-(--text)" title="已上课时间">
          <Icon name="clock" size={20} strokeWidth={2.25} className="text-(--text-3)" />
          <span className="tnum text-[28px] font-black leading-none">{mmss(elapsed)}</span>
        </div>
      </header>

      {/* characters on this page */}
      {page.hubs.length > 1 && (
        <nav className="shrink-0 flex justify-center gap-2.5 px-5 pt-4 pb-1 flex-wrap" aria-label="角色">
          {page.hubs.map((h, i) => <HubTab key={h.id} theme={theme} hub={h} active={i === hubIdx} onClick={() => goHub(i)} />)}
        </nav>
      )}

      {/* the mind map, plus the page's small signals */}
      <main className={cx('flex-1 min-h-0 px-5 py-3', !narrow && page.signals?.length ? 'grid grid-cols-[minmax(0,1fr)_220px] gap-5' : 'flex')}>
        <MindMap key={`${page.id}:${hub.id}`} theme={theme} page={page} hub={hub} narrow={narrow}
          onVisual={setVisual} onStory={() => setDrawer('story')} />
        {page.signals && page.signals.length > 0 && !narrow && <Signals theme={theme} page={page} />}
      </main>

      {/* footer: theme tray, pause, now playing */}
      <footer className="shrink-0 grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 h-[92px] border-t-2 border-(--line) bg-white" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="flex items-center gap-2 min-w-0 overflow-x-auto scroll-thin py-1.5">
          {trayKeys.map(k => <TrayButton key={k} k={k} theme={theme} onClick={() => set({ tray: k })} />)}
        </div>
        <button onClick={() => engine.togglePause()} aria-label={playing ? '暂停' : '继续'} style={{ '--edge': playing ? 'var(--color-brand-dark)' : 'var(--line)' } as CSSProperties}
          className={cx('w-16 h-16 rounded-full grid place-items-center', playing ? 'btn3d bg-brand text-white' : 'btn2d bg-white border-2 border-(--line) text-(--text-3)')}>
          <Icon name={playing ? 'pause' : 'play'} size={28} />
        </button>
        <div className="flex items-center justify-end gap-3 min-w-0">
          <NowPlaying theme={theme} />
          <Button variant="secondary" size="lg" icon="more" aria-label="更多" onClick={() => setDrawer('more')} className="!text-(--text-2) shrink-0" />
        </div>
      </footer>

      {tray && theme.tray[tray] && (
        <Sheet open onClose={() => set({ tray: null })} title={TRAY_LABEL[tray]} side="bottom">
          <TraySheet theme={theme} k={tray} onVisual={setVisual} />
        </Sheet>
      )}
      <Sheet open={drawer === 'more'} onClose={() => setDrawer(null)} title="更多" side="bottom">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto">
          <MoreTile icon="music" label="律动音乐" onClick={() => setDrawer('library')} />
          <MoreTile icon="board" label="白板" onClick={() => setDrawer('board')} />
          {theme.lyrics && <MoreTile icon="note" label="歌词" onClick={() => { setDrawer(null); setVisual({ src: theme.lyrics!, title: '歌词' }) }} />}
          {theme.sheets?.map(v => <MoreTile key={v.src} icon="image" label={v.title} onClick={() => { setDrawer(null); setVisual(v) }} />)}
        </div>
        {theme.story && <p className="note max-w-3xl mx-auto mt-5 text-[15px]"><span className="label block mb-1">故事背景</span>{theme.story}</p>}
      </Sheet>
      <Sheet open={drawer === 'library'} onClose={() => setDrawer(null)} title="律动音乐" side="bottom">
        <div className="lg:grid lg:grid-cols-[1fr_320px] lg:gap-6">
          <TrackList tracks={content.tracks()} stage />
          <div className="mt-4 lg:mt-0"><TempoPanel /></div>
        </div>
      </Sheet>
      <Sheet open={drawer === 'board'} onClose={() => setDrawer(null)} title="白板" side="bottom"><Whiteboard strokes={strokes} /></Sheet>
      {hub.storyId && <StoryDrawer open={drawer === 'story'} onClose={() => setDrawer(null)} activityId={hub.storyId} narration />}
      {visual && <VisualOverlay visual={visual} onClose={() => setVisual(null)} />}
    </div>
  )
}

/* ---------------------------------------------------------------- character tabs */
function HubArt({ hub, className }: { hub: Hub; className?: string }) {
  if (!hub.art) return <span className={cx('font-black text-brand-ink tracking-[0.06em]', className)}>{hub.glyph}</span>
  return <img src={hub.art} alt="" className={hub.fill ? 'w-full h-full object-cover' : 'w-[78%] h-[78%] object-contain'} draggable={false} />
}

function HubTab({ theme, hub, active, onClick }: { theme: ThemeMap; hub: Hub; active: boolean; onClick: () => void }) {
  const es = useEngineState()
  const live = hubCues(hub).some(c => es.bedId === cueId(theme, c) || es.foreId === cueId(theme, c))
  return (
    <button onClick={onClick} aria-current={active} style={{ '--edge': active ? 'var(--color-blue-200)' : 'var(--line)' } as CSSProperties}
      className={cx('btn2d flex items-center gap-2.5 h-14 pl-1.5 pr-4 rounded-full border-2 transition-colors', active ? 'border-blue-200 !bg-blue-50' : 'border-(--line) bg-white')}>
      <span className={cx('w-10 h-10 rounded-full bg-white grid place-items-center overflow-hidden border-2 text-[11px]', active ? 'border-blue-300' : 'border-(--line)')}><HubArt hub={hub} /></span>
      <span className={cx('font-extrabold text-[16px]', active ? 'text-brand-ink' : 'text-(--text)')}>{hub.name}</span>
      {live && <Eq className="text-brand" />}
    </button>
  )
}

/** Three bouncing bars: something of this character is playing. */
function Eq({ className }: { className?: string }) {
  return (
    <span className={cx('inline-flex items-end gap-[3px] h-4', className)} aria-label="正在播放">
      {[0, 1, 2].map(i => <i key={i} className="eq-bar w-[4px] rounded-full bg-current" style={{ animationDelay: `${i * 0.15}s` }} />)}
    </span>
  )
}

/* ---------------------------------------------------------------- the mind map */
function MindMap({ theme, page, hub, narrow, onVisual, onStory }:
  { theme: ThemeMap; page: MapPage; hub: Hub; narrow: boolean; onVisual: (v: Visual) => void; onStory: () => void }) {
  const es = useEngineState()
  const wrap = useRef<HTMLDivElement>(null)
  const node = useRef<HTMLButtonElement>(null)
  const pills = useRef(new Map<string, HTMLElement>())
  const [paths, setPaths] = useState<Array<{ id: string; d: string }>>([])
  const slots = page.customSlots ?? 0
  const left = hub.cues.slice(0, Math.ceil((hub.cues.length + slots) / 2))
  const right = hub.cues.slice(left.length)
  const nodeLive = hub.center ? es.bedId === cueId(theme, hub.center) : false
  const liveCue = hubCues(hub).find(c => es.bedId === cueId(theme, c) || es.foreId === cueId(theme, c))
  const card = liveCue?.card ?? hub.card

  // Connectors: one curve from the character to each piece of its music. Measured, so they follow
  // the layout at any screen size.
  useLayoutEffect(() => {
    if (narrow) { setPaths([]); return }
    const measure = () => {
      const w = wrap.current, n = node.current
      if (!w || !n) return
      const o = w.getBoundingClientRect(), r = n.getBoundingClientRect()
      const cx0 = r.left + r.width / 2 - o.left, cy0 = r.top + r.height / 2 - o.top, rad = r.width / 2
      const out: Array<{ id: string; d: string }> = []
      pills.current.forEach((el, id) => {
        const p = el.getBoundingClientRect()
        const onLeft = p.left + p.width / 2 < r.left + r.width / 2
        const x1 = (onLeft ? p.right : p.left) - o.left, y1 = p.top + p.height / 2 - o.top
        const ang = Math.atan2(y1 - cy0, x1 - cx0)
        const x0 = cx0 + Math.cos(ang) * (rad + 6), y0 = cy0 + Math.sin(ang) * (rad + 6)
        const mx = (x0 + x1) / 2
        out.push({ id, d: `M ${x0.toFixed(1)} ${y0.toFixed(1)} C ${mx.toFixed(1)} ${y0.toFixed(1)}, ${mx.toFixed(1)} ${y1.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}` })
      })
      setPaths(out)
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (wrap.current) ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [hub, narrow])

  const reg = (id: string) => (el: HTMLElement | null) => { if (el) pills.current.set(id, el); else pills.current.delete(id) }
  const liveIds = new Set([es.bedId, es.foreId].filter(Boolean))

  const center = (
    <div className="flex flex-col items-center gap-3 min-w-0">
      <span className="relative grid place-items-center shrink-0">
        <button ref={node} onClick={() => hub.center && play(theme, hub.center)} disabled={!hub.center?.file} aria-label={hub.center ? `${hub.name}：${hub.center.name}` : hub.name}
          className={cx('hub-node relative rounded-full bg-white grid place-items-center', !hub.center?.file && 'is-plain')}
          style={{ width: 'clamp(128px, 22vh, 208px)', height: 'clamp(128px, 22vh, 208px)' }}>
          <HubArt hub={hub} className="text-[clamp(32px,5.5vh,52px)]" />
        </button>
        {nodeLive && <span className="hub-ring" aria-hidden="true" />}
      </span>
      <div className="text-center">
        <div className="font-black text-[24px] leading-tight text-(--text)">{hub.name}</div>
        {page.target && page.hubs.length === 1 && <div className="text-[13px] font-bold text-(--text-2) mt-0.5">{page.target}</div>}
      </div>
      {hub.center && <CuePill theme={theme} cue={hub.center} filled />}
      <div className="flex items-center gap-2">
        {card && (
          <button onClick={() => onVisual({ src: card, title: liveCue?.card ? liveCue.name : `${hub.name}的节奏型` })} className="btn2d h-14 rounded-[14px] border-2 border-(--line) bg-white overflow-hidden px-1.5 flex items-center gap-2" style={{ '--edge': 'var(--line)' } as CSSProperties} aria-label="放大图片">
            <img src={card} alt="" className="h-10 w-auto max-w-[120px] object-cover rounded-[8px]" draggable={false} />
            <Icon name="search" size={18} strokeWidth={2.5} className="text-(--text-3) mr-1.5" />
          </button>
        )}
        {hub.storyId && <Button variant="secondary" size="lg" icon="book" onClick={onStory}>故事和旁白</Button>}
      </div>
    </div>
  )

  if (narrow) return (
    <div className="flex-1 overflow-auto scroll-thin">
      <div className="relative flex flex-col items-center gap-4 py-4">{center}</div>
      <div className="grid gap-3 sm:grid-cols-2 pb-6">
        {hub.cues.map(c => <CuePill key={c.id} theme={theme} cue={c} />)}
        {page.signals?.map(c => <CuePill key={c.id} theme={theme} cue={c} />)}
      </div>
    </div>
  )

  return (
    <div ref={wrap} className="relative flex-1 min-w-0 min-h-0 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-[clamp(24px,4vw,64px)]">
      <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
        {paths.map(p => {
          const live = liveIds.has(cueId(theme, { id: p.id } as Cue))
          return <path key={p.id} d={p.d} fill="none" stroke={live ? 'var(--color-brand)' : 'var(--color-blue-200)'} strokeWidth={live ? 4 : 3} strokeLinecap="round" strokeDasharray={p.id.startsWith('slot') ? '2 8' : undefined} />
        })}
      </svg>
      <div className="relative flex flex-col items-end justify-center gap-[clamp(10px,2vh,18px)] min-w-0">
        {left.map(c => <CuePill key={c.id} theme={theme} cue={c} ref={reg(c.id)} />)}
      </div>
      <div className="relative">{center}</div>
      <div className="relative flex flex-col items-start justify-center gap-[clamp(10px,2vh,18px)] min-w-0">
        {right.map(c => <CuePill key={c.id} theme={theme} cue={c} ref={reg(c.id)} />)}
        {Array.from({ length: slots }, (_, i) => <CustomSlot key={i} ref={reg(`slot${i}`)} />)}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- one piece of music */
// States, in order of loudness: 待补 (dashed, grey) < idle (white) < centre (pale blue) < playing (solid blue).
function CuePill({ theme, cue, filled, ref }: { theme: ThemeMap; cue: Cue; filled?: boolean; ref?: (el: HTMLElement | null) => void }) {
  const live = useLive(theme, cue)
  const pos = useCuePos(live, cue.kind)
  const missing = !cue.file
  const meta = missing ? '待补' : cue.kind === 'shot' ? '信号' : cue.kind === 'loop' ? '循环' : cue.secs ? mmss(cue.secs) : ''
  return (
    <button ref={ref} onClick={() => play(theme, cue)} disabled={missing} aria-pressed={live}
      style={{ '--edge': missing ? 'transparent' : live ? 'var(--color-brand-dark)' : filled ? 'var(--color-blue-200)' : 'var(--line)' } as CSSProperties}
      className={cx('relative w-full max-w-[320px] min-h-[64px] flex items-center gap-3 text-left rounded-[18px] border-2 pl-2 pr-4 py-2 transition-colors',
        missing ? 'border-dashed border-(--line-dark) bg-(--surface-2) text-(--text-3) cursor-not-allowed' : live ? 'btn3d border-brand bg-brand text-white' : filled ? 'btn2d border-blue-200 !bg-blue-50' : 'btn2d border-(--line) bg-white',
        filled && 'min-w-[264px] max-w-[300px]')}>
      {cue.art ? (
        <span className={cx('relative w-14 h-14 shrink-0 rounded-[12px] bg-white grid place-items-center border-2', live ? 'border-white/60' : 'border-(--line)')}>
          <img src={cue.art} alt="" className="w-[86%] h-[86%] object-contain" style={cue.flip ? { transform: 'scaleY(-1)' } : undefined} draggable={false} />
          {cue.count && <span className="absolute -bottom-1.5 -left-1.5 min-w-6 h-6 px-1 rounded-full text-[12px] font-extrabold text-white bg-blue-700 grid place-items-center tnum">{cue.count}</span>}
          {!missing && <span className={cx('absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full grid place-items-center', live ? 'bg-white text-brand-ink' : 'bg-brand text-white')}><Icon name={live ? 'pause' : 'play'} size={12} strokeWidth={3} /></span>}
        </span>
      ) : (
        <span className={cx('w-11 h-11 shrink-0 rounded-full grid place-items-center', missing ? 'bg-(--line)' : live ? 'bg-white/20 text-white' : filled ? 'bg-white text-brand-ink' : 'bg-blue-50 text-brand-ink')}>
          <Icon name={missing ? 'clock' : live ? (cue.kind === 'shot' ? 'stop' : 'pause') : cue.kind === 'shot' ? 'sparkle' : 'play'} size={20} strokeWidth={2.5} />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className={cx('block font-extrabold text-[16px] leading-snug', !missing && !live && 'text-(--text)')}>{cue.name}</span>
        <span className={cx('block text-[13px] font-bold leading-snug mt-0.5 truncate', live ? 'text-white/85' : missing ? 'text-(--text-3)' : 'text-(--text-2)')}>
          {[cue.sub, meta].filter(Boolean).join(' · ')}
        </span>
      </span>
      {live && <Eq className="text-white shrink-0" />}
      {cue.key && <span className="absolute -top-3 -right-2 h-6 px-2 rounded-full bg-gold text-gold-ink text-[12px] font-extrabold inline-flex items-center gap-1 shadow-[0_2px_0_var(--color-gold-dark)]"><Star />重点</span>}
      {live && cue.kind !== 'loop' && <span className="absolute left-4 right-4 bottom-1 h-1 rounded-full overflow-hidden bg-white/30"><span className="block h-full rounded-full bg-white" style={{ width: `${pos * 100}%` }} /></span>}
    </button>
  )
}

function Star() {
  return <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.5 1.3 6.6L12 17.2l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" fill="currentColor" /></svg>
}

function CustomSlot({ ref }: { ref?: (el: HTMLElement | null) => void }) {
  return (
    <div ref={ref} className="w-full max-w-[320px] min-h-[64px] flex items-center gap-3 rounded-[18px] border-2 border-dashed border-(--line-dark) pl-2 pr-4 py-2 text-(--text-3)">
      <span className="w-11 h-11 rounded-full border-2 border-dashed border-(--line-dark) grid place-items-center"><Icon name="plus" size={20} strokeWidth={2.5} /></span>
      <span><span className="block font-extrabold text-[15px]">老师自己的音乐</span><span className="block text-[13px] font-bold">以后开放</span></span>
    </div>
  )
}

/* ---------------------------------------------------------------- page signals */
function Signals({ theme, page }: { theme: ThemeMap; page: MapPage }) {
  const engine = getEngine()
  const es = useEngineState()
  const signals = page.signals ?? []
  const anyShot = signals.some(s => s.kind === 'shot')
  return (
    <aside className="min-h-0 flex flex-col gap-3">
      <div className="label px-1">小信号</div>
      <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-auto scroll-thin pb-1">
        {signals.map(s => <SignalTile key={s.id} theme={theme} cue={s} gold={signals.length === 1} />)}
      </div>
      {anyShot && (
        <div className="flex items-center justify-between text-[13px] font-bold text-(--text-2) px-1">
          <span>信号时音乐</span>
          <Toggle checked={es.mode === 'pause'} onChange={v => engine.setMode(v ? 'pause' : 'duck')} label={es.mode === 'pause' ? '暂停' : '减弱'} />
        </div>
      )}
    </aside>
  )
}

function SignalTile({ theme, cue, gold }: { theme: ThemeMap; cue: Cue; gold?: boolean }) {
  const live = useLive(theme, cue)
  const pos = useCuePos(live, cue.kind)
  // A page with a single shared signal (说出节奏密码来！) gives it the whole column, in gold.
  if (gold) return (
    <button onClick={() => play(theme, cue)} disabled={!cue.file} aria-pressed={live} style={{ '--edge': 'var(--color-gold-dark)' } as CSSProperties}
      className={cx('btn3d relative flex-1 max-h-[220px] min-h-[120px] flex flex-col items-center justify-center gap-1 px-3 py-3 rounded-[18px] border-2 border-gold text-center overflow-hidden', live ? 'bg-gold' : 'bg-gold-soft')}>
      <span className="w-12 h-12 rounded-full bg-gold text-gold-ink grid place-items-center mb-1.5 border-2 border-white/70"><Icon name={live ? 'stop' : 'key'} size={24} strokeWidth={2.5} /></span>
      <span className="block font-black text-[20px] leading-snug text-gold-ink">{cue.name}</span>
      {cue.sub && <span className="block text-[13px] font-bold text-gold-ink/75">{cue.sub}</span>}
      <span className="absolute left-0 bottom-0 h-1.5 bg-gold-dark" style={{ width: `${pos * 100}%` }} />
    </button>
  )
  return (
    <button onClick={() => play(theme, cue)} disabled={!cue.file} aria-pressed={live} style={{ '--edge': live ? 'var(--color-brand-dark)' : 'var(--line)' } as CSSProperties}
      className={cx('relative min-h-[72px] flex items-center gap-3 px-2.5 py-2.5 rounded-[16px] border-2 text-left overflow-hidden', live ? 'btn3d bg-brand border-brand text-white' : 'btn2d bg-white border-(--line)')}>
      <span className={cx('w-11 h-11 shrink-0 rounded-full grid place-items-center', live ? 'bg-white/20 text-white' : 'bg-blue-50 text-brand-ink')}><Icon name={live ? (cue.kind === 'shot' ? 'stop' : 'pause') : cue.kind === 'shot' ? 'sparkle' : 'play'} size={20} strokeWidth={2.5} /></span>
      <span className="min-w-0">
        <span className="block font-extrabold leading-snug text-[16px]">{cue.name}</span>
        {(cue.sub || cue.from) && <span className={cx('block text-[13px] font-bold leading-snug mt-0.5', live ? 'text-white/85' : 'text-(--text-2)')}>{cue.from ? `来自 ${cue.from}` : cue.sub}</span>}
      </span>
      <span className="absolute left-0 bottom-0 h-1.5 bg-white/60" style={{ width: `${pos * 100}%` }} />
    </button>
  )
}

/* ---------------------------------------------------------------- footer */
const TRAY_ICON: Record<keyof Tray, IconName> = { song: 'mic', backing: 'music', full: 'playCircle', narr: 'book', assess: 'headphones' }

function TrayButton({ k, theme, onClick }: { k: keyof Tray; theme: ThemeMap; onClick: () => void }) {
  const es = useEngineState()
  const cues = theme.tray[k] ?? []
  const live = cues.some(c => es.bedId === cueId(theme, c))
  return (
    <button onClick={onClick} style={{ '--edge': live ? 'var(--color-blue-200)' : 'var(--line)' } as CSSProperties}
      aria-label={TRAY_LABEL[k]} className={cx('btn2d h-14 px-3 sm:px-4 rounded-[14px] border-2 inline-flex items-center gap-2 font-extrabold text-[15px] whitespace-nowrap', live ? 'tile-live text-brand-ink' : 'bg-white border-(--line) text-(--text)')}>
      <Icon name={TRAY_ICON[k]} size={22} strokeWidth={2.25} className={live ? '' : 'text-brand-ink'} /><span className="hidden sm:inline">{TRAY_LABEL[k]}</span>
      {live ? <Eq className="text-brand" /> : cues.length > 1 && <span className="hidden sm:inline tnum text-[13px] text-(--text-3)">{cues.length}</span>}
    </button>
  )
}

function NowPlaying({ theme }: { theme: ThemeMap }) {
  const es = useEngineState()
  const all = useMemo(() => themeCues(theme), [theme])
  const id = es.foreId ?? es.bedId
  const cue = id ? all.find(c => cueId(theme, c) === id) : undefined
  const pos = useCuePos(!!cue, es.foreId ? 'shot' : 'once')
  if (!cue) return <div className="hidden lg:block text-[13px] font-bold text-(--text-3) text-right">点一段音乐开始</div>
  return (
    <div className="hidden md:block min-w-0 max-w-[280px] w-full">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-extrabold text-[15px] truncate">{cue.name}{cue.sub ? <span className="text-(--text-2) font-bold">　{cue.sub}</span> : null}</span>
        <span className="tnum text-[13px] font-bold text-(--text-2) shrink-0">{cue.kind === 'loop' ? '循环' : cue.secs ? `${mmss(pos * cue.secs)} / ${mmss(cue.secs)}` : ''}</span>
      </div>
      <div className="bar mt-1.5 !h-2.5"><span style={{ width: `${pos * 100}%`, transition: 'none' }} /></div>
    </div>
  )
}

function MoreTile({ icon, label, onClick }: { icon: IconName; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="card card-press h-28 px-3 flex flex-col items-center justify-center gap-2.5 text-(--text)">
      <span className="w-11 h-11 rounded-[12px] bg-blue-50 text-brand-ink grid place-items-center"><Icon name={icon} size={24} strokeWidth={2.25} /></span>
      <span className="font-extrabold text-[15px] leading-tight text-center">{label}</span>
    </button>
  )
}

/* ---------------------------------------------------------------- tray sheet */
function TraySheet({ theme, k, onVisual }: { theme: ThemeMap; k: keyof Tray; onVisual: (v: Visual) => void }) {
  const cues = theme.tray[k] ?? []
  const visual: Visual | undefined = k === 'song' ? (theme.lyrics ? { src: theme.lyrics, title: '歌词' } : undefined) : k === 'assess' ? theme.sheets?.[0] : undefined
  const blurb: Partial<Record<keyof Tray, string>> = {
    full: '较长的完整音乐。适合老师直接播放，带孩子体验整个故事。',
    assess: '孩子熟悉每个角色的音乐以后，用来检查他们能不能只靠耳朵分辨和回应。',
    backing: '老师自己带活动时用。',
    narr: '旁白录音自带音乐。播放时会接替正在放的音乐。',
  }
  return (
    <div className="max-w-3xl mx-auto">
      {blurb[k] && <p className="text-(--text-2) mb-4">{blurb[k]}</p>}
      <ul className="space-y-3">{cues.map(c => <TrayRow key={c.id} theme={theme} cue={c} />)}</ul>
      {visual && (
        <button onClick={() => onVisual(visual)} className="card card-press mt-4 w-full flex items-center gap-4 p-3 text-left" style={{ '--edge': 'var(--line)' } as CSSProperties}>
          <img src={visual.src} alt="" className="h-20 w-auto rounded-[10px] border-2 border-(--line)" />
          <span className="font-extrabold text-[16px]">{visual.title}</span>
          <Icon name="chevronRight" className="ml-auto text-(--text-3)" strokeWidth={3} />
        </button>
      )}
    </div>
  )
}

function TrayRow({ theme, cue }: { theme: ThemeMap; cue: Cue }) {
  const live = useLive(theme, cue)
  const pos = useCuePos(live, cue.kind)
  const missing = !cue.file
  return (
    <li className={cx('relative card flex items-center gap-4 p-3 pr-5 overflow-hidden', live && 'tile-live', missing && '!border-dashed !bg-(--surface-2)')}>
      <button onClick={() => play(theme, cue)} disabled={missing} aria-label={live ? '停止' : '播放'} aria-pressed={live}
        style={{ '--edge': live ? 'var(--color-brand-dark)' : 'var(--line)' } as CSSProperties}
        className={cx('shrink-0 w-14 h-14 rounded-full grid place-items-center', missing ? 'border-2 border-dashed border-(--line-dark) text-(--text-3)' : live ? 'btn3d bg-brand text-white' : 'btn2d bg-white text-brand-ink border-2 border-(--line)')}>
        <Icon name={missing ? 'clock' : live ? 'pause' : 'play'} size={22} />
      </button>
      <div className="min-w-0 flex-1">
        <div className={cx('font-extrabold text-[16px]', missing && 'text-(--text-3)')}>{cue.name}</div>
        <div className="text-[13px] font-bold text-(--text-2)">{[cue.sub, missing ? '待补' : null].filter(Boolean).join(' · ')}</div>
      </div>
      {cue.secs ? <span className="tnum font-bold text-(--text-2)">{live ? `${mmss(pos * cue.secs)} / ` : ''}{mmss(cue.secs)}</span> : null}
      {live && <span className="absolute left-0 bottom-0 h-1.5 bg-brand" style={{ width: `${pos * 100}%` }} />}
    </li>
  )
}

/* ---------------------------------------------------------------- full-screen visual */
function VisualOverlay({ visual, onClose }: { visual: Visual; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[70] bg-white flex flex-col" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="flex items-center justify-between px-6 h-16 shrink-0">
        <div className="font-extrabold text-[20px]">{visual.title}</div>
        <button onClick={onClose} aria-label="关闭" className="w-12 h-12 rounded-[12px] grid place-items-center text-(--text-2) hover:bg-(--surface-2)"><Icon name="x" strokeWidth={2.5} /></button>
      </div>
      <div className="flex-1 min-h-0 grid place-items-center p-6 pt-0">
        <img src={visual.src} alt={visual.title} className="max-w-full max-h-full object-contain" draggable={false} />
      </div>
      <p className="text-center text-[13px] font-bold text-(--text-2) pb-4">点任意位置关闭，音乐不会停。</p>
    </div>
  )
}

