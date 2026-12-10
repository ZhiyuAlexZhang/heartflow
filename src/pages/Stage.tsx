import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Button, Chip, Icon, Pulse, SectionBar, Sheet, Toggle, cx, mmss, useNow } from '@/design'
import { content, decodedFiles, narrationFile, type Activity } from '@/content'
import { getEngine, useBedPosition, useEngineState } from '@/audio/useEngine'
import { usePlan } from '@/plans/repo'
import type { Block, Plan } from '@/plans/types'
import { SegmentCard, useNarrationProbe } from './ActivityDetail'
import { SignalArt } from './SignalArt'
import { TempoPanel, TrackList } from './Movement'
import { Sticker } from '@/design/Scene'

// Class mode. One rule from the PRD: simplify. The screen shows only the current step of the plan,
// with the music for that step as big tiles. Everything else is a drawer.

interface Step { block: Block; sectionIndex: number; sectionTitle: string; sectionMinutes: number; indexInSection: number; sectionLength: number }
function flatten(plan: Plan): Step[] {
  return plan.sections.flatMap((s, si) => s.blocks.map((b, bi) => ({ block: b, sectionIndex: si, sectionTitle: s.title, sectionMinutes: s.minutes, indexInSection: bi, sectionLength: s.blocks.length })))
}

export default function Stage() {
  const { id } = useParams()
  const { plan, loading } = usePlan(id)
  if (loading) return null
  if (!plan) return <div className="p-10"><p>没有这份教案。<Link to="/">回到我的教案</Link></p></div>
  return <StageView plan={plan} />
}

function StageView({ plan }: { plan: Plan }) {
  const engine = getEngine()
  const es = useEngineState()
  const steps = useMemo(() => flatten(plan), [plan])
  const [params] = useSearchParams()
  const [i, setI] = useState(() => Math.max(0, Math.min(Number(params.get('step') ?? 0) || 0, Math.max(0, flatten(plan).length - 1))))
  const [drawer, setDrawer] = useState<null | 'library' | 'board' | 'story' | 'more'>(null)
  const startedAt = useRef(Date.now())
  const strokes = useRef<Stroke[]>([])
  const sectionStart = useRef(Date.now())
  const now = useNow(1000)
  const step = steps[i]

  useEffect(() => {
    const ids = [...new Set(steps.flatMap(s => s.block.kind === 'activity' ? [s.block.activityId] : []))]
    engine.preload(decodedFiles(ids))
    return () => { engine.stopAll() }
  }, [engine, steps])

  const go = (d: number) => setI(k => { const n = Math.max(0, Math.min(steps.length - 1, k + d)); if (steps[n]?.sectionIndex !== steps[k]?.sectionIndex) sectionStart.current = Date.now(); return n })

  // Keyboard and presentation clicker: Space/B/. pause; ←/→ or PageUp/PageDown step the music of the current activity;
  // [ ] move between steps.
  const stepMusic = useRef<(d: number) => void>(() => {})
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'TEXTAREA') return
      if (e.key === ' ' || e.key === 'b' || e.key === 'B' || e.key === '.') { e.preventDefault(); engine.togglePause() }
      else if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); stepMusic.current(1) }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); stepMusic.current(-1) }
      else if (e.key === ']') go(1)
      else if (e.key === '[') go(-1)
      else if (e.key === 'Escape') setDrawer(null)
    }
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey)
  }, [engine])

  const elapsed = (now - startedAt.current) / 1000
  const sectionElapsed = (now - sectionStart.current) / 1000
  const total = plan.sections.reduce((n, s) => n + s.minutes, 0) * 60
  const budgetSoFar = plan.sections.slice(0, (step?.sectionIndex ?? 0) + 1).reduce((n, s) => n + s.minutes, 0) * 60

  if (steps.length === 0) return (
    <div className="h-full grid place-items-center p-10 text-center">
      <div><p className="text-xl">这份教案还是空的。</p><Link to={`/plans/${plan.id}`}>去备课</Link></div>
    </div>
  )

  const playing = !!(es.bedId || es.foreId)
  const overall = Math.min(1, elapsed / total)
  void sectionElapsed; void budgetSoFar

  return (
    <div className="h-full flex flex-col select-none bg-white" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      {/* top: X, one bar, one timer */}
      <header className="shrink-0 flex items-center gap-6 px-6 h-16">
        <Link to={`/plans/${plan.id}`} className="w-14 h-14 -ml-3 rounded-[14px] grid place-items-center text-(--text-3) hover:bg-(--surface-2)" aria-label="退出"><Icon name="x" size={28} strokeWidth={2.5} /></Link>
        <SectionBar parts={plan.sections.map(x => x.minutes)} filled={overall} fill="var(--color-green)" className="flex-1" />
        <div className="tnum text-[40px] font-extrabold leading-none text-(--text)" title="已用时间">{mmss(elapsed)}</div>
      </header>

      {/* center: the current step */}
      <main className="flex-1 min-h-0 px-6 pt-2 pb-4">
        <StepView key={step.block.id} step={step} plan={plan} stepMusicRef={stepMusic} openStory={() => setDrawer('story')} />
      </main>

      {/* bottom: back, pause, next, more */}
      <footer className="shrink-0 grid grid-cols-[1fr_auto_1fr] items-center px-6 h-[120px] border-t-2 border-(--line)" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="xl" onClick={() => go(-1)} disabled={i === 0} className="w-[120px]">上一步</Button>
          <Button variant="secondary" size="xl" icon="more" aria-label="更多" onClick={() => setDrawer('more')} className="!text-(--text-3)" />
        </div>
        <button onClick={() => engine.togglePause()} aria-label={playing ? '暂停' : '继续'} style={{ '--edge': playing ? 'var(--color-brand-dark)' : 'var(--line)' } as React.CSSProperties}
          className={cx('w-16 h-16 rounded-full grid place-items-center', playing ? 'btn3d bg-brand text-white' : 'btn2d bg-white border-2 border-(--line) text-(--text-3)')}>
          <Icon name={playing ? 'pause' : 'play'} size={28} />
        </button>
        <div className="flex justify-end">
          <Button variant="success" size="xl" onClick={() => go(1)} disabled={i === steps.length - 1} className="w-[200px]">下一步</Button>
        </div>
      </footer>

      <Sheet open={drawer === 'more'} onClose={() => setDrawer(null)} title="更多" side="bottom">
        <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto">
          <TrayTile icon="music" label="律动音乐" onClick={() => setDrawer('library')} />
          <TrayTile icon="pen" label="白板" onClick={() => setDrawer('board')} />
          {step.block.kind === 'activity' && <TrayTile icon="book" label="故事 · 旁白" onClick={() => setDrawer('story')} />}
        </div>
      </Sheet>
      <Sheet open={drawer === 'library'} onClose={() => setDrawer(null)} title="律动音乐" side="bottom">
        <div className="lg:grid lg:grid-cols-[1fr_320px] lg:gap-6">
          <TrackList tracks={content.tracks()} stage />
          <div className="mt-4 lg:mt-0"><TempoPanel /></div>
        </div>
      </Sheet>
      <Sheet open={drawer === 'board'} onClose={() => setDrawer(null)} title="白板" side="bottom"><Whiteboard strokes={strokes} /></Sheet>
      {step.block.kind === 'activity' && <StoryDrawer open={drawer === 'story'} onClose={() => setDrawer(null)} activityId={step.block.activityId} narration={step.block.narration} />}
    </div>
  )
}

function TrayTile({ icon, label, onClick }: { icon: 'music' | 'pen' | 'book'; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="card card-press h-32 flex flex-col items-center justify-center gap-3 text-(--text)" style={{ '--edge': 'var(--line)' } as React.CSSProperties}>
      <Icon name={icon} size={32} strokeWidth={2.25} className="text-brand-ink" /><span className="font-bold text-[17px]">{label}</span>
    </button>
  )
}

/* ---------------------------------------------------------------- step views */
function StepView({ step, plan, stepMusicRef, openStory }: { step: Step; plan: Plan; stepMusicRef: React.MutableRefObject<(d: number) => void>; openStory: () => void }) {
  const b = step.block
  switch (b.kind) {
    case 'activity': return <ActivityStep block={b} stepMusicRef={stepMusicRef} openStory={openStory} />
    case 'movement': return <MovementStep trackIds={b.trackIds} stepMusicRef={stepMusicRef} />
    case 'theme-song': return <ThemeSongStep themeId={b.themeId} />
    case 'note': return <TextStep kicker="笔记" text={b.text || '（空）'} />
    case 'prompt': return <TextStep kicker={`Teaching Prompt · ${{ verbal: '口头', visual: '视觉', physical: '身体' }[b.mode]}`} text={b.text || '（空）'} />
    case 'custom': return <TextStep kicker="自己的活动" title={b.title || '（未命名）'} text={b.text} extra={b.materials.length > 0 ? `需要：${b.materials.join('，')}` : undefined} />
    case 'link': return (
      <div className="h-full grid place-items-center text-center">
        <div>
          <div className="label mb-4">链接</div>
          <a href={b.url || '#'} target="_blank" rel="noreferrer" className="btn3d inline-flex items-center gap-3 bg-brand text-white rounded-[16px] px-10 h-20 font-bold text-[28px]" style={{ '--edge': 'var(--color-brand-dark)' } as React.CSSProperties}><Icon name="link" size={28} />{b.title || '打开链接'}</a>
          <div className="text-[13px] text-(--text-3) mt-4 break-all max-w-[60ch]">{b.url || '还没有填链接'}</div>
        </div>
      </div>
    )
  }
  void plan
}

function TextStep({ kicker, title, text, extra }: { kicker: string; title?: string; text: string; extra?: string }) {
  return (
    <div className="h-full grid place-items-center text-center px-6">
      <div className="max-w-[40ch]">
        <div className="label mb-4">{kicker}</div>
        {title && <h2 className="text-[32px] mb-4">{title}</h2>}
        <p className="font-bold text-[clamp(24px,3vw,40px)] leading-snug whitespace-pre-wrap">{text}</p>
        {extra && <p className="text-(--text-2) mt-5 text-[17px]">{extra}</p>}
      </div>
    </div>
  )
}

function ActivityStep({ block, stepMusicRef, openStory }: { block: Extract<Block, { kind: 'activity' }>; stepMusicRef: React.MutableRefObject<(d: number) => void>; openStory: () => void }) {
  const engine = getEngine()
  const es = useEngineState()
  const a = content.activity(block.activityId)
  if (!a) return <TextStep kicker="活动" text="找不到这个活动" />
  const theme = a.themeId ? content.theme(a.themeId) : undefined
  const segments = a.segments.filter(s => block.segmentIds.includes(s.id))
  const signals = block.signals && theme && a.signalSetId ? theme.signalSets[a.signalSetId] ?? [] : []
  const bedFor = (sid: string) => `seg:${a.id}:${sid}`
  stepMusicRef.current = (d: number) => {
    if (segments.length === 0) return
    const cur = segments.findIndex(s => es.bedId === bedFor(s.id))
    const n = cur < 0 ? (d > 0 ? 0 : segments.length - 1) : (cur + d + segments.length) % segments.length
    const s = segments[n]; engine.playBed({ id: bedFor(s.id), file: s.file, kind: 'loop' })
  }
  const n = Math.max(1, segments.length)
  return (
    <div className="h-full grid gap-4" style={{ gridTemplateColumns: signals.length ? '1fr minmax(170px, 220px)' : '1fr' }}>
      <div className="min-h-0 flex flex-col gap-3">
        <div className="flex items-center gap-4">
          <h2 className="text-[28px] shrink-0">{a.title.zh}</h2>
          {a.segments.find(x => x.img)?.img && <Sticker src={a.segments.find(x => x.img)!.img!} size={84} tone="u3" shape="circle" className="ml-2" />}
          <button onClick={openStory} className="bubble left text-left text-[17px] font-semibold text-(--text) max-w-[60ch] truncate" title={a.teachingPoint.zh}>{a.teachingPoint.zh}</button>
          <button onClick={openStory} className="ml-auto btn2d inline-flex items-center gap-2 h-14 px-6 rounded-[16px] border-2 border-(--line) bg-white text-brand-ink font-bold text-[15px] shrink-0" style={{ '--edge': 'var(--line)' } as React.CSSProperties}><Icon name="book" size={22} strokeWidth={2.5} />故事{block.narration && ' · 旁白'}</button>
        </div>
        <div className="flex-1 min-h-0 grid gap-4" style={{ gridTemplateColumns: `repeat(${Math.min(n, 4)}, minmax(0, 1fr))`, gridAutoRows: n > 4 ? 'minmax(0, 1fr)' : undefined }}>
          {segments.map(s => (
            <SegmentCard key={s.id} big name={s.name.zh} sub={s.sub} img={s.img} glyph={s.glyph} bars={s.bars}
              live={es.bedId === bedFor(s.id)} dim={!!es.bedId?.startsWith(`seg:${a.id}:`) && es.bedId !== bedFor(s.id)} missing={es.missing.includes(s.file)}
              onClick={() => engine.playBed({ id: bedFor(s.id), file: s.file, kind: 'loop' }, { toggle: true })} />
          ))}
        </div>
      </div>
      {signals.length > 0 && (
        <div className="min-h-0 flex flex-col gap-3">
          {signals.map(s => <SignalTile key={s.id} id={`sig:${s.id}`} name={s.name.zh} sub={s.sub} art={s.art} file={s.file} />)}
          <div className="mt-auto flex items-center justify-between text-[13px] font-bold text-(--text-2) px-1">
            <span>信号时音乐</span>
            <Toggle checked={es.mode === 'pause'} onChange={v => engine.setMode(v ? 'pause' : 'duck')} label={es.mode === 'pause' ? '暂停' : '减弱'} />
          </div>
        </div>
      )}
    </div>
  )
}

function SignalTile({ id, name, sub, art, file }: { id: string; name: string; sub?: string; art: 'moon' | 'meteor' | 'cloud' | 'sparkle'; file: string }) {
  const engine = getEngine()
  const es = useEngineState()
  const live = es.foreId === id
  const [pos, setPos] = useState(0)
  useEffect(() => { if (!live) { setPos(0); return } let r = 0; const t = () => { setPos(engine.forePosition()); r = requestAnimationFrame(t) }; r = requestAnimationFrame(t); return () => cancelAnimationFrame(r) }, [live, engine])
  return (
    <button onClick={() => engine.playFore({ id, file, kind: 'oneshot' })} disabled={es.missing.includes(file)}
      style={{ '--edge': 'var(--line)' } as React.CSSProperties}
      className={cx('card card-press relative flex-1 min-h-0 flex flex-col items-center justify-center gap-1 p-3 overflow-hidden disabled:opacity-50', live && 'tile-live')}>
      <span className="w-[min(100%,110px)] aspect-square"><SignalArt kind={art} /></span>
      <span className="font-bold text-[19px] leading-none">{name}</span>
      {sub && <span className="text-[13px] text-(--text-3)">{sub}</span>}
      <span className="absolute left-0 bottom-0 h-1.5 bg-brand" style={{ width: `${pos * 100}%` }} />
    </button>
  )
}

function MovementStep({ trackIds, stepMusicRef }: { trackIds: string[]; stepMusicRef: React.MutableRefObject<(d: number) => void> }) {
  const engine = getEngine()
  const es = useEngineState()
  const tracks = trackIds.map(id => content.track(id)).filter((t): t is NonNullable<typeof t> => !!t)
  stepMusicRef.current = (d: number) => {
    if (!tracks.length) return
    const cur = tracks.findIndex(t => es.bedId === `lib:${t.id}`)
    const t = tracks[cur < 0 ? (d > 0 ? 0 : tracks.length - 1) : (cur + d + tracks.length) % tracks.length]
    engine.playBed({ id: `lib:${t.id}`, file: t.file, kind: 'media', loop: true, rate: true })
  }
  return (
    <div className="h-full lg:grid lg:grid-cols-[1fr_300px] lg:gap-6 overflow-auto scroll-thin">
      <div><h2 className="text-[32px] mb-5">律动音乐</h2><TrackList tracks={tracks} stage /></div>
      <div className="mt-4 lg:mt-0"><TempoPanel /></div>
    </div>
  )
}

function ThemeSongStep({ themeId }: { themeId: string }) {
  const engine = getEngine()
  const es = useEngineState()
  const t = content.theme(themeId)
  const id = `theme:${themeId}`
  const live = es.bedId === id
  const pos = useBedPosition(live)
  if (!t) return null
  return (
    <div className="h-full grid md:grid-cols-[1fr_1fr] gap-6 items-center">
      <button onClick={() => engine.playBed({ id, file: t.song.file, kind: 'media' }, { toggle: true })} aria-pressed={live}
        style={{ '--edge': live ? 'var(--color-brand-dark)' : 'var(--line)' } as React.CSSProperties}
        className={cx('card relative h-[min(60vh,420px)] w-full overflow-hidden flex flex-col items-center justify-center gap-4', live ? 'btn3d !bg-brand !border-brand text-white' : 'btn2d text-brand-ink')}>
        <Icon name={live ? 'pause' : 'play'} size={64} />
        <span className="text-[40px] font-bold">《{t.song.name}》</span>
        <span className={cx('text-[15px]', live ? 'text-white/75' : 'text-(--text-3)')}>主题歌 · {t.song.by}</span>
        <Pulse bars={['l', 'm', 's']} size="lg" live={live} color={live ? 'white' : 'var(--color-ink)'} />
        <span className="absolute left-0 bottom-0 h-2 bg-white/60" style={{ width: `${pos * 100}%` }} />
      </button>
      <div className="font-bold text-[clamp(17px,1.9vw,24px)] leading-relaxed space-y-4 overflow-auto scroll-thin max-h-[72vh] text-(--text)">
        {t.song.lyrics.map((v, i) => <p key={i} className="whitespace-pre-line">{v}</p>)}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- story drawer */
export function StoryDrawer({ open, onClose, activityId, narration }: { open: boolean; onClose: () => void; activityId: string; narration: boolean }) {
  const a = content.activity(activityId)
  if (!a) return null
  return <Sheet open={open} onClose={onClose} title={`${a.title.zh} · 故事`} width={560}><StoryBody a={a} narration={narration} /></Sheet>
}
function StoryBody({ a, narration }: { a: Activity; narration: boolean }) {
  const engine = getEngine()
  const es = useEngineState()
  const narr = useNarrationProbe(a)
  return (
    <div className="space-y-4 text-[17px] leading-relaxed">
      <div className="note"><div className="label mb-1">老师要记住的</div><p className="text-[15px]">{a.teachingPoint.zh}</p></div>
      {a.story.map((e, i) => {
        if (e.t === 'h') return <h3 key={i} className="pt-3">{e.text}</h3>
        if (e.t === 'note') return <p key={i} className="note text-(--text-2) text-[15px]">{e.text}</p>
        if (e.t === 'cue') { const s = a.segments.find(x => x.id === e.segmentId); return s ? <button key={i} onClick={() => engine.playBed({ id: `seg:${a.id}:${s.id}`, file: s.file, kind: 'loop' })} className="inline-flex items-center gap-2 mr-2 h-10 pl-3 pr-4 rounded-full border-2 border-(--line) bg-white text-(--text-2) font-bold text-[15px] hover:bg-(--surface-2)"><Pulse bars={s.bars} size="sm" />{e.label}</button> : null }
        if (e.t === 'sig') { const sg = a.themeId && a.signalSetId ? content.signal(a.themeId, a.signalSetId, e.signalId) : undefined; return sg ? <Chip key={i} onClick={() => engine.playFore({ id: `sig:${sg.id}`, file: sg.file, kind: 'oneshot' })}>{e.label}</Chip> : null }
        const has = narration && narr.files.has(e.narrationId)
        const live = es.foreId === `narr:${e.narrationId}`
        return (
          <div key={i} className="flex gap-3">
            {narration && (
              <button disabled={!has} aria-label={has ? '播放旁白' : '还没有录音'} onClick={() => engine.playFore({ id: `narr:${e.narrationId}`, file: narrationFile(e.narrationId), kind: 'media', pausesBed: true }, { toggle: true })}
                className={cx('shrink-0 w-12 h-12 mt-0.5 rounded-full grid place-items-center border-2 transition-colors', has ? (live ? 'bg-brand text-white border-brand' : 'border-(--line) text-brand-ink hover:bg-(--surface-2)') : 'border-dashed border-(--line) text-(--text-3)')}>
                <Icon name={live ? 'pause' : 'play'} size={16} />
              </button>
            )}
            <p>{e.text}</p>
          </div>
        )
      })}
    </div>
  )
}

/* ---------------------------------------------------------------- whiteboard */
export type Stroke = { color: string; width: number; pts: Array<[number, number]> }
export function Whiteboard({ strokes }: { strokes: React.MutableRefObject<Stroke[]> }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const cur = useRef<Stroke | null>(null)
  const [color, setColor] = useState('#4B4B4B')
  const redraw = () => {
    const c = ref.current; if (!c) return
    const g = c.getContext('2d')!; g.clearRect(0, 0, c.width, c.height)
    for (const s of strokes.current) { g.strokeStyle = s.color; g.lineWidth = s.width; g.beginPath(); s.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke() }
  }
  useEffect(() => {
    const c = ref.current; if (!c) return
    const dpr = window.devicePixelRatio || 1
    const r = c.getBoundingClientRect(); c.width = r.width * dpr; c.height = r.height * dpr
    const g = c.getContext('2d')!; g.scale(dpr, dpr); g.lineCap = 'round'; g.lineJoin = 'round'
    redraw()
  })
  const pt = (e: React.PointerEvent) => { const r = ref.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as [number, number] }
  const down = (e: React.PointerEvent) => {
    const s: Stroke = { color, width: e.pointerType === 'pen' ? 3 + e.pressure * 5 : 5, pts: [pt(e)] }
    cur.current = s; strokes.current.push(s); ref.current!.setPointerCapture(e.pointerId)
    const g = ref.current!.getContext('2d')!; g.strokeStyle = s.color; g.lineWidth = s.width; g.beginPath(); g.moveTo(...s.pts[0])
  }
  const move = (e: React.PointerEvent) => { const s = cur.current; if (!s) return; const p = pt(e); s.pts.push(p); const g = ref.current!.getContext('2d')!; g.lineTo(...p); g.stroke() }
  const up = () => { cur.current = null }
  const clear = () => { strokes.current = []; redraw() }
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        {['#4B4B4B', '#0EA5E9', '#EA4B4B', '#F5C400', '#5BB318'].map(c => <button key={c} aria-label="颜色" onClick={() => setColor(c)} className={cx('w-10 h-10 rounded-full border-4 transition-transform', color === c ? 'border-(--line-dark) scale-110' : 'border-white')} style={{ background: c }} />)}
        <Button variant="secondary" size="sm" icon="trash" onClick={clear} className="ml-auto">清空</Button>
      </div>
      <canvas ref={ref} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className="w-full h-[60vh] rounded-[20px] bg-white border-2 border-(--line) touch-none" />
      <p className="text-[13px] text-(--text-3) mt-2">关掉抽屉不会清空，离开课堂才会。</p>
    </div>
  )
}
