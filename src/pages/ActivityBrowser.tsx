import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Chip, Empty, Icon, ObjectiveChip, Pulse, cx } from '@/design'
import { content, DOMAIN_LABEL, type Activity, type Domain, type Objective } from '@/content'
import { Sticker } from '@/design/Scene'

// Shared between the Library page and the plan editor's "add" sheet. Teachers browse by teaching
// objective first (what they want to teach), theme second (what the children will hear).
export function ActivityBrowser({ onPick, compact, pickLabel = '加入教案' }: { onPick?: (a: Activity) => void; compact?: boolean; pickLabel?: string }) {
  const [codes, setCodes] = useState<string[]>([])
  const [themeId, setThemeId] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const all = content.activities()
  const themes = content.themes()

  const byDomain = useMemo(() => {
    const used = new Set(all.flatMap(a => a.objectives))
    const m = new Map<Domain, Objective[]>()
    for (const o of content.objectives()) if (used.has(o.code)) m.set(o.domain, [...(m.get(o.domain) ?? []), o])
    return m
  }, [all])

  const list = all.filter(a =>
    (!themeId || a.themeId === themeId) &&
    codes.every(c => a.objectives.includes(c)) &&
    (!q || `${a.title.zh} ${a.title.en ?? ''} ${a.tagline?.zh ?? ''}`.toLowerCase().includes(q.toLowerCase())))

  const toggle = (c: string) => setCodes(xs => xs.includes(c) ? xs.filter(x => x !== c) : [...xs, c])
  const clear = () => { setCodes([]); setThemeId(null); setQ('') }

  return (
    <div className={cx(!compact && 'lg:grid lg:grid-cols-[256px_1fr] lg:gap-12')}>
      <aside className={cx('mb-6', !compact && 'lg:mb-0')}>
        <label className="relative block mb-6">
          <Icon name="search" size={20} strokeWidth={2.5} className="absolute left-4 top-1/2 -translate-y-1/2 text-(--text-3)" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="搜索" className="w-full h-12 pl-12 pr-4 bg-(--surface-2) border-2 border-(--line) rounded-[14px] focus:border-brand-soft2 focus:bg-white focus:shadow-none" />
        </label>
        {[...byDomain.entries()].map(([d, os]) => (
          <div key={d} className="mb-5">
            <div className="label mb-2">{DOMAIN_LABEL[d].zh}</div>
            <div className="flex flex-wrap gap-2">{os.map(o => <ObjectiveChip key={o.code} o={o} active={codes.includes(o.code)} onClick={() => toggle(o.code)} />)}</div>
          </div>
        ))}
        <div className="label mb-2">主题</div>
        <div className="flex flex-wrap gap-2">
          {themes.map(t => <Chip key={t.id} active={themeId === t.id} onClick={() => setThemeId(themeId === t.id ? null : t.id)}>{t.title.zh}</Chip>)}
        </div>
        {(codes.length > 0 || themeId || q) && <button className="text-[13px] font-bold text-brand-ink mt-5" onClick={clear}>清除筛选</button>}
      </aside>

      {list.length === 0 ? (
        <Empty title="没有符合的活动" body="去掉一个筛选条件试试。" art="img/yutu-kan.png" action={<Button variant="secondary" onClick={clear}>清除筛选</Button>} />
      ) : (
        <ul className="space-y-4">{list.map(a => <ActivityRow key={a.id} a={a} onPick={onPick} pickLabel={pickLabel} compact={compact} />)}</ul>
      )}
    </div>
  )
}

export function ActivityRow({ a, onPick, pickLabel, compact }: { a: Activity; onPick?: (a: Activity) => void; pickLabel?: string; compact?: boolean }) {
  const theme = a.themeId ? content.theme(a.themeId) : undefined
  const art = a.segments.find(s => s.img)?.img
  return (
    <li className="card p-6 flex gap-6 items-center">
      <Link to={`/library/${a.id}`} className="shrink-0">
        {art ? <Sticker src={art} size={compact ? 96 : 140} tone={['u3', 'u2', 'u4', 'u1'][a.id.length % 4]} shape="square" /> : <span className="grid place-items-center rounded-[24px] bg-warm font-display font-bold text-[56px] text-(--text-2)" style={{ width: compact ? 96 : 140, height: compact ? 96 : 140 }}>{a.segments[0]?.glyph ?? '♪'}</span>}
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <Link to={`/library/${a.id}`} className="font-bold text-[19px] text-(--text) hover:text-brand-ink">{a.title.zh}</Link>
          {a.experimental && <Chip>试验</Chip>}
        </div>
        <div className="text-(--text-2) mt-0.5">{theme?.title.zh} · {a.level} · {a.minutes} 分钟</div>
        {!compact && a.tagline && <p className="text-(--text-2) mt-1">{a.tagline.zh}</p>}
        <div className="mt-3 flex flex-wrap gap-2">{a.objectives.slice(0, compact ? 3 : 5).map(c => content.objective(c)).filter(Boolean).map(o => <ObjectiveChip key={o!.code} o={o!} />)}</div>
        {!compact && (
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            {a.segments.map(s => (
              <span key={s.id} className="inline-flex items-center gap-2 text-[13px] font-bold text-(--text-2)"><Pulse bars={s.bars} size="sm" />{s.name.zh}</span>
            ))}
          </div>
        )}
      </div>
      {onPick && <Button variant="primary" size="sm" onClick={() => onPick(a)}>{pickLabel}</Button>}
    </li>
  )
}
