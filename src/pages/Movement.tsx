import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Icon, ObjectiveChip, PageTitle, Pulse, cx } from '@/design'
import { content, type Track } from '@/content'
import { getEngine, useEngineState } from '@/audio/useEngine'

export default function Movement() {
  const engine = getEngine()
  const tracks = content.tracks()
  const borrowed = tracks.filter(t => t.borrowed).length
  useEffect(() => () => { engine.stopAll() }, [engine])
  return (
    <>
      <PageTitle title="律动音乐" sub="点出脉搏，音乐跟着你走。" actions={<Link to="/library"><Button variant="secondary" icon="layers">主题活动</Button></Link>} />
      <div className="lg:grid lg:grid-cols-[1fr_368px] lg:gap-12 items-start">
        <div className="max-w-[600px]">
          {borrowed > 0 && <p className="note text-(--text-2) mb-5">{borrowed} 段暂借主题音乐，基础律动音乐到位后替换。</p>}
          <TrackList tracks={tracks} />
        </div>
        <div className="mt-8 lg:mt-0 lg:sticky lg:top-12"><TempoPanel /></div>
      </div>
    </>
  )
}

export function TrackList({ tracks, stage, selectable, selected, onToggleSelect }:
  { tracks: Track[]; stage?: boolean; selectable?: boolean; selected?: Set<string>; onToggleSelect?: (id: string) => void }) {
  const engine = getEngine()
  const es = useEngineState()
  return (
    <ul className={cx('grid gap-4', stage ? 'sm:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2')}>
      {tracks.map(t => {
        const live = es.bedId === `lib:${t.id}`
        const bpm = Math.round(t.bpm * (live ? es.rate : 1))
        return (
          <li key={t.id} className={cx('card p-5 flex items-center gap-4 transition-colors', live && 'tile-live')}>
            <button aria-pressed={live} aria-label={`${live ? '停止' : '播放'} ${t.name.zh}`}
              onClick={() => engine.playBed({ id: `lib:${t.id}`, file: t.file, kind: 'media', loop: true, rate: true }, { toggle: true })}
              style={{ '--edge': live ? 'var(--color-brand-dark)' : 'var(--line)' } as React.CSSProperties}
              className={cx('shrink-0 w-14 h-14 rounded-full grid place-items-center', live ? 'btn3d bg-brand text-white' : 'btn2d bg-white text-brand-ink border-2 border-(--line)')}>
              <Icon name={live ? 'stop' : 'play'} size={24} />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2 flex-wrap"><span className="font-bold text-[17px]">{t.name.zh}</span><span className="text-[13px] text-(--text-3)">{t.meter}</span></div>
              <div className="mt-1.5 flex items-center gap-3">
                <Pulse bars={t.bars} size="sm" live={live} beatMs={60000 / bpm} color={live ? 'var(--color-brand)' : 'var(--color-ink)'} />
                <span className="tnum text-[13px] font-bold text-(--text-2)">{bpm} BPM</span>
              </div>
              {!stage && <div className="mt-2 flex flex-wrap gap-1.5">{t.objectives.slice(0, 2).map(c => content.objective(c)).filter(Boolean).map(o => <ObjectiveChip key={o!.code} o={o!} />)}</div>}
            </div>
            {selectable && (
              <button role="checkbox" aria-checked={selected?.has(t.id)} onClick={() => onToggleSelect?.(t.id)}
                className={cx('shrink-0 w-9 h-9 rounded-[10px] border-2 grid place-items-center transition-colors', selected?.has(t.id) ? 'bg-brand border-brand text-white' : 'border-(--line) bg-white')}>
                {selected?.has(t.id) && <Icon name="check" size={18} strokeWidth={3} />}
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export function TempoPanel() {
  const engine = getEngine()
  const es = useEngineState()
  const [hit, setHit] = useState(false)
  const track = es.bedId?.startsWith('lib:') ? content.track(es.bedId.slice(4)) : undefined
  const pct = Math.round(es.rate * 100)
  const tap = () => { engine.tap(track?.bpm); setHit(true); window.setTimeout(() => setHit(false), 90) }
  return (
    <div className="card p-6">
      <div className="flex items-baseline justify-between mb-4">
        <h3>点出脉搏</h3>
        <span className="tnum text-(--text-2) text-[13px] font-bold">{track ? `${Math.round(track.bpm * es.rate)} BPM` : '先选一段音乐'}</span>
      </div>
      <button onClick={tap} style={{ '--edge': 'var(--color-brand-dark)' } as React.CSSProperties}
        className={cx('btn3d w-full h-32 rounded-[16px] grid place-items-center font-extrabold text-[28px] caps text-white select-none touch-manipulation', hit ? 'bg-brand-dark' : 'bg-brand')}>
        <span className="flex items-center gap-3"><Icon name="tap" size={32} strokeWidth={2.5} />Tap</span>
      </button>
      <div className="text-[13px] text-(--text-2) mt-3 min-h-5 text-center">
        {es.tapCount > 0 && es.tapCount < 3 ? `再点 ${3 - es.tapCount} 下` : es.tapBpm ? `你点的是 ${Math.round(es.tapBpm)} BPM` : '连续点三下以上'}
      </div>
      <div className="mt-5">
        <div className="flex items-center justify-between text-[13px] font-bold text-(--text-2) mb-2"><span>速度</span><span className="tnum text-brand-ink">{pct}%</span></div>
        <input type="range" min={60} max={150} value={pct} onChange={e => engine.setRate(Number(e.target.value) / 100)} className="w-full h-2" aria-label="速度" />
        <div className="flex justify-between text-[13px] text-(--text-3) mt-1"><span>慢</span><button className="text-brand-ink font-bold" onClick={() => engine.setRate(1, true)}>原速</button><span>快</span></div>
      </div>
    </div>
  )
}
