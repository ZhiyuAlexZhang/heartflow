import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button, Chip, Icon, ObjectiveChip, Pulse, Sheet, cx, useToast } from '@/design'
import { content, decodedFiles, narrationFile, type Activity } from '@/content'
import { getEngine, useBedPosition, useEngineState } from '@/audio/useEngine'
import { blankPlan, planRepo, usePlans } from '@/plans/repo'
import { uid, type Plan } from '@/plans/types'
import { SignalArt } from './SignalArt'

export default function ActivityDetail() {
  const { id } = useParams()
  const a = id ? content.activity(id) : undefined
  if (!a) return <p className="text-(--text-2)">没有这个活动。<Link to="/library">回到素材库</Link></p>
  return <Detail a={a} />
}

function Detail({ a }: { a: Activity }) {
  const theme = a.themeId ? content.theme(a.themeId) : undefined
  const signals = theme && a.signalSetId ? theme.signalSets[a.signalSetId] ?? [] : []
  const engine = getEngine()
  const es = useEngineState()
  const [picker, setPicker] = useState(false)
  const toast = useToast()
  const nav = useNavigate()
  const plans = usePlans().filter(p => !p.isTemplate)
  const narr = useNarrationProbe(a)
  const anyLive = a.segments.some(s => es.bedId === `seg:${a.id}:${s.id}`)

  useEffect(() => { engine.preload(decodedFiles([a.id])); return () => { engine.stopAll() } }, [a.id, engine])

  const addTo = async (p: Plan) => {
    const next = { ...p, sections: p.sections.map((s, i) => i === Math.min(1, p.sections.length - 1)
      ? { ...s, blocks: [...s.blocks, { id: uid(), kind: 'activity' as const, activityId: a.id, segmentIds: a.segments.map(s => s.id), narration: true, signals: signals.length > 0 }] }
      : s) }
    await planRepo.save(next); setPicker(false); toast(`已加入「${p.title}」`); nav(`/plans/${p.id}`)
  }
  const newPlan = async () => { const p = blankPlan(`${a.title.zh} · 新教案`); await addTo(p) }

  return (
    <>
      <Link to="/library" className="inline-flex items-center gap-1.5 text-[13px] text-(--text-3) hover:text-brand-ink mb-6"><Icon name="arrowLeft" size={18} strokeWidth={2.5} />素材库</Link>
      <div className="lg:grid lg:grid-cols-[1fr_368px] lg:gap-12 items-start">
        <div className="min-w-0 max-w-[600px]">
          <div className="text-(--text-2)">{theme?.title.zh} · {a.level} · 建议 {a.minutes} 分钟</div>
          <h1 className="mt-1">{a.title.zh}</h1>
          {a.tagline && <p className="text-(--text-2) mt-2">{a.tagline.zh}</p>}
          <div className="mt-4 flex flex-wrap gap-2">{a.objectives.map(c => content.objective(c)).filter(Boolean).map(o => <ObjectiveChip key={o!.code} o={o!} />)}</div>

          <h2 className="mt-12 mb-4">音乐段落</h2>
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3">
            {a.segments.map(s => {
              const live = es.bedId === `seg:${a.id}:${s.id}`
              return <SegmentCard key={s.id} name={s.name.zh} sub={s.sub} img={s.img} glyph={s.glyph} bars={s.bars} live={live} dim={anyLive && !live}
                missing={es.missing.includes(s.file)}
                onClick={() => engine.playBed({ id: `seg:${a.id}:${s.id}`, file: s.file, kind: 'loop' }, { toggle: true })} />
            })}
          </div>
          {signals.length > 0 && (
            <>
              <h2 className="mt-12 mb-4">信号</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {signals.map(s => (
                  <button key={s.id} className={cx('card card-press flex flex-col items-center p-5 gap-2', es.foreId === `sig:${s.id}` && 'tile-live')} style={{ '--edge': 'var(--line)' } as React.CSSProperties}
                    onClick={() => engine.playFore({ id: `sig:${s.id}`, file: s.file, kind: 'oneshot' })}>
                    <span className="w-24 h-24"><SignalArt kind={s.art} /></span>
                    <span className="font-bold text-[17px]">{s.name.zh}</span>
                    <span className="text-[13px] text-(--text-3)">{s.sub}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          <h2 className="mt-12 mb-2">故事与旁白</h2>
          <p className="text-(--text-2) mb-5">{narr.total > 0 ? `${narr.have} / ${narr.total} 段有录音` : '还没有录音'}</p>
          <div className="space-y-4">
            {a.story.map((e, i) => {
              if (e.t === 'h') return <h3 key={i} className="pt-4">{e.text}</h3>
              if (e.t === 'note') return <p key={i} className="note text-(--text-2)">{e.text}</p>
              if (e.t === 'cue') { const s = a.segments.find(x => x.id === e.segmentId); return <span key={i} className="inline-flex items-center gap-2 text-[13px] font-bold text-(--text-2) border-2 border-(--line) rounded-full h-8 px-3 mr-2">{s && <Pulse bars={s.bars} size="sm" />}{e.label}</span> }
              if (e.t === 'sig') return <Chip key={i} className="mr-2">{e.label}</Chip>
              const has = narr.files.has(e.narrationId)
              const live = es.foreId === `narr:${e.narrationId}`
              return (
                <div key={i} className="flex gap-4">
                  <button disabled={!has} aria-label={has ? '播放旁白' : '还没有录音'} onClick={() => engine.playFore({ id: `narr:${e.narrationId}`, file: narrationFile(e.narrationId), kind: 'media', pausesBed: true }, { toggle: true })}
                    className={cx('shrink-0 w-10 h-10 mt-0.5 rounded-full grid place-items-center border-2 transition-colors', has ? (live ? 'bg-brand border-brand text-white' : 'border-(--line) text-brand-ink hover:bg-(--surface-2)') : 'border-dashed border-(--line) text-(--text-3)')}>
                    <Icon name={live ? 'pause' : 'play'} size={14} />
                  </button>
                  <p className="leading-relaxed text-[17px]">{e.text}</p>
                </div>
              )
            })}
          </div>
        </div>

        <aside className="mt-12 lg:mt-0 lg:sticky lg:top-12 space-y-4">
          <div className="card p-6">
            <Button variant="primary" className="w-full" onClick={() => setPicker(true)}>加入教案</Button>
          </div>
          <div className="note"><div className="label mb-1">老师要记住的</div><p className="text-(--text)">{a.teachingPoint.zh}</p></div>
          {a.materials.length > 0 && <Panel title="需要准备"><ul className="space-y-2">{a.materials.map((m, i) => <li key={i} className="flex gap-2"><Icon name="check" size={18} strokeWidth={3} className="text-green shrink-0 mt-0.5" />{m.zh}</li>)}</ul></Panel>}
          {a.variations.length > 0 && (
            <Panel title="换一种乐器">
              <ul className="space-y-3">{a.variations.map((v, i) => <li key={i}><div className="font-bold">{v.instrument.zh}</div><div className="text-(--text-2) text-[13px]">{v.note.zh}</div></li>)}</ul>
            </Panel>
          )}
        </aside>
      </div>

      <Sheet open={picker} onClose={() => setPicker(false)} title="加入哪份教案？">
        <Button variant="primary" className="w-full mb-5" onClick={newPlan}>用这个活动新建教案</Button>
        {plans.length === 0 ? <p className="text-(--text-2)">还没有教案。</p> : (
          <ul className="space-y-3">{plans.map(p => (
            <li key={p.id}><button className="card card-press w-full text-left px-5 py-4" style={{ '--edge': 'var(--line)' } as React.CSSProperties} onClick={() => addTo(p)}>
              <div className="font-bold text-[17px]">{p.title}</div><div className="text-[13px] text-(--text-3)">{p.sections.length} 个环节</div>
            </button></li>
          ))}</ul>
        )}
      </Sheet>
    </>
  )
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="card p-6"><h3 className="label mb-3">{title}</h3>{children}</section>
}

export function SegmentCard({ name, sub, img, glyph, bars, live, dim, missing, onClick, big }:
  { name: string; sub?: string; img?: string; glyph?: string; bars: Array<'l' | 'm' | 's'>; live: boolean; dim?: boolean; missing?: boolean; onClick: () => void; stage?: boolean; big?: boolean }) {
  const pos = useBedPosition(live)
  return (
    <button onClick={onClick} aria-pressed={live} disabled={missing} style={{ '--edge': live ? 'var(--color-brand-soft2)' : 'var(--line)' } as React.CSSProperties}
      className={cx('card card-press relative flex flex-col items-center gap-2 overflow-hidden text-center min-h-0 disabled:opacity-50 transition-[opacity,transform] duration-200',
        big ? 'p-6 h-full' : 'p-4', live && 'tile-live !border-brand !border-4', dim && 'opacity-60')}>
      <div className={cx('w-full flex-1 min-h-0 flex items-center justify-center rounded-[16px] p-4', big ? '' : 'h-32', live ? 'bg-white/70' : 'bg-warm')}>
        {img ? <img src={img} alt="" className="h-full w-auto max-w-full object-contain drop-shadow-[0_6px_0_rgba(0,0,0,0.08)]" /> : <span className={cx('font-display font-bold leading-none', live ? 'text-brand-ink' : 'text-(--text-2)', big ? 'text-[clamp(80px,14vw,200px)]' : 'text-6xl')}>{glyph ?? '♪'}</span>}
      </div>
      <div className={cx('font-bold leading-none', big ? 'text-[clamp(24px,3vw,40px)]' : 'text-[17px]', live && 'text-brand-ink')}>{name}</div>
      {sub && <div className="text-[13px] text-(--text-3)">{sub}</div>}
      <Pulse bars={bars} size={big ? 'lg' : undefined} live={live} color={live ? 'var(--color-brand)' : 'var(--color-ink)'} />
      {missing && <div className="text-[13px] text-(--text-3)">音频未加载</div>}
      <span className="absolute left-0 bottom-0 h-1.5 bg-brand transition-[width] duration-100" style={{ width: live ? `${pos * 100}%` : 0 }} />
    </button>
  )
}

/** Checks which narration recordings exist (HEAD requests), once per activity. */
export function useNarrationProbe(a: Activity) {
  const ids = useMemo(() => a.story.filter(e => e.t === 'p').map(e => (e as { narrationId: string }).narrationId), [a])
  const [files, setFiles] = useState<Set<string>>(new Set())
  useEffect(() => {
    let live = true
    Promise.all(ids.map(id => fetch(narrationFile(id), { method: 'HEAD' }).then(r => (r.ok && !(r.headers.get('content-type') || '').includes('text/html') ? id : null)).catch(() => null)))
      .then(xs => { if (live) setFiles(new Set(xs.filter((x): x is string => !!x))) })
    return () => { live = false }
  }, [ids])
  return { files, have: files.size, total: ids.length }
}
