import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { DndContext, PointerSensor, KeyboardSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Button, Chip, Icon, Input, ObjectiveChip, Pulse, Sheet, Stepper, Textarea, Toggle, cx, useToast } from '@/design'
import { content, type Activity } from '@/content'
import { duplicatePlan, planRepo, usePlan } from '@/plans/repo'
import { planMinutes, uid, type Block, type Plan, type Section } from '@/plans/types'
import { summarize } from '@/plans/summary'
import { ActivityBrowser } from './ActivityBrowser'
import { Flat, type FlatName } from '@/design/Flat'
import { TrackList } from './Movement'

export default function PlanEditor() {
  const { id } = useParams()
  const { plan, loading, save } = usePlan(id)
  const nav = useNavigate()
  const toast = useToast()
  const [adding, setAdding] = useState<string | null>(null)
  const [menu, setMenu] = useState(false)
  const [saved, setSaved] = useState(true)
  const [active, setActive] = useState(0)

  const update = useCallback((fn: (p: Plan) => Plan) => {
    if (!plan) return
    const next = fn(plan); setSaved(false); save(next).then(() => setSaved(true))
  }, [plan, save])

  if (loading) return null
  if (!plan) return <p className="text-(--text-2)">没有这份教案。<Link to="/">回到我的教案</Link></p>

  const total = planMinutes(plan)
  const s = summarize(plan)
  const readOnly = !!plan.isTemplate

  const copy = async () => { const p = duplicatePlan(plan, `${plan.title}（副本）`); await planRepo.save(p); toast('已复制'); nav(`/plans/${p.id}`) }
  const remove = async () => { if (!confirm(`删除「${plan.title}」？`)) return; await planRepo.remove(plan.id); nav('/') }

  const setSection = (sid: string, fn: (s: Section) => Section) => update(p => ({ ...p, sections: p.sections.map(x => x.id === sid ? fn(x) : x) }))
  const addBlock = (sid: string, b: Block) => { setSection(sid, x => ({ ...x, blocks: [...x.blocks, b] })); setAdding(null) }
  const moveSection = (i: number, dir: -1 | 1) => update(p => { const j = i + dir; if (j < 0 || j >= p.sections.length) return p; return { ...p, sections: arrayMove(p.sections, i, j) } })

  return (
    <>
      <div className="flex items-center gap-3 mb-10">
        <Link to="/" className="w-12 h-12 rounded-[12px] grid place-items-center text-(--text-3) hover:bg-(--surface-2)" aria-label="返回"><Icon name="arrowLeft" strokeWidth={2.5} /></Link>
        <span className="text-[13px] text-(--text-3) font-bold ml-auto">{readOnly ? '模板' : saved ? '已保存' : '保存中'}</span>
        {readOnly ? <Button variant="primary" onClick={copy}>用这个模板</Button> : (
          <>
            <div className="relative">
              <Button variant="secondary" icon="more" aria-label="更多" onClick={() => setMenu(m => !m)} className="!text-(--text-3)" />
              {menu && (
                <div className="absolute right-0 top-14 z-20 card p-2 w-44" onMouseLeave={() => setMenu(false)}>
                  <button className="w-full text-left px-3 h-11 rounded-[10px] hover:bg-(--surface-2) font-bold" onClick={() => { setMenu(false); copy() }}>复制教案</button>
                  <button className="w-full text-left px-3 h-11 rounded-[10px] hover:bg-red-soft hover:text-red font-bold" onClick={() => { setMenu(false); remove() }}>删除教案</button>
                </div>
              )}
            </div>
            <Link to={`/class/${plan.id}`}><Button variant="primary">开始上课</Button></Link>
          </>
        )}
      </div>

      <div className="max-w-[640px]">
        <input value={plan.title} disabled={readOnly} onChange={e => update(p => ({ ...p, title: e.target.value }))} aria-label="教案标题"
          className="font-display text-[34px] font-bold w-full bg-transparent border-0 border-b-2 border-transparent focus:border-brand-soft2 focus:shadow-none disabled:opacity-100 px-0 py-1 rounded-none leading-tight" />
        <div className="flex items-center gap-4 mt-1">
          <input value={plan.subtitle ?? ''} disabled={readOnly} placeholder="副标题" onChange={e => update(p => ({ ...p, subtitle: e.target.value }))} aria-label="副标题"
            className="flex-1 bg-transparent border-0 px-0 py-1 text-(--text-2) placeholder:text-(--text-3) focus:shadow-none disabled:opacity-100" />
          <span className={cx('tnum font-bold shrink-0', total > 45 ? 'text-red' : 'text-(--text-2)')}>{total} / 45 分钟</span>
        </div>
      </div>

      <div className="mt-8 lg:grid lg:grid-cols-[280px_1fr] lg:gap-12 items-start">
        {/* left: the path of sections */}
        <ol className="relative flex flex-col items-center gap-6 py-2">
          {plan.sections.map((sec, i) => {
            const u = UNITS[i % UNITS.length]
            const style = { '--u': `var(--color-${u})`, '--u-dark': `var(--color-${u}-dark)` } as React.CSSProperties
            const on = i === active
            return (
              <li key={sec.id} style={style} className="flex flex-col items-center">
                <button onClick={() => setActive(i)} className={cx('node', on && 'is-current')} aria-label={sec.title} aria-pressed={on}><span className="text-white font-display font-bold text-[28px] tnum">{i + 1}</span></button>
                <div className={cx('mt-3 text-center leading-tight', on ? 'text-(--text)' : 'text-(--text-2)')}><div className="font-bold text-[15px]">{sec.title}</div><div className="text-[13px] text-(--text-3) tnum">{sec.minutes} 分 · {sec.blocks.length} 项</div></div>
                {i < plan.sections.length - 1 && <span className="mt-4 w-1.5 h-6 rounded-full bg-(--line)" />}
              </li>
            )
          })}
          {!readOnly && (
            <li className="flex flex-col items-center">
              <button onClick={() => { update(p => ({ ...p, sections: [...p.sections, { id: uid(), title: '新环节', minutes: 5, blocks: [] }] })); setActive(plan.sections.length) }} className="w-[72px] h-[72px] rounded-full border-4 border-dashed border-(--line) grid place-items-center text-(--text-3) hover:border-brand-soft2 hover:text-brand-ink" aria-label="新环节"><Icon name="plus" size={28} strokeWidth={3} /></button>
            </li>
          )}
        </ol>

        {/* right: the selected section */}
        {plan.sections[active] ? (() => {
          const sec = plan.sections[active]; const i = active
          const u = UNITS[i % UNITS.length]
          const style = { '--u': `var(--color-${u})`, '--u-dark': `var(--color-${u}-dark)` } as React.CSSProperties
          return (
            <div style={style} className="min-w-0 max-w-[640px]">
              <div className="band px-6 py-5 flex flex-wrap items-center gap-x-4 gap-y-3">
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-bold opacity-85">环节 {i + 1}</div>
                  <input value={sec.title} disabled={readOnly} onChange={e => setSection(sec.id, x => ({ ...x, title: e.target.value }))} aria-label="环节名称"
                    className="w-full font-display font-bold text-[24px] bg-transparent border-0 px-0 text-white placeholder:text-white/60 focus:shadow-none disabled:opacity-100" />
                </div>
                {readOnly ? <span className="tnum font-bold">{sec.minutes} 分</span> : (
                  <div className="flex items-center gap-2">
                    <Stepper value={sec.minutes} onChange={v => setSection(sec.id, x => ({ ...x, minutes: v }))} suffix="分" max={45} />
                    <Button variant="ghost" size="sm" icon="chevronDown" onClick={() => { moveSection(i, -1); setActive(Math.max(0, i - 1)) }} aria-label="上移" className="rotate-180 !text-white/80 hover:!bg-white/15" />
                    <Button variant="ghost" size="sm" icon="chevronDown" onClick={() => { moveSection(i, 1); setActive(Math.min(plan.sections.length - 1, i + 1)) }} aria-label="下移" className="!text-white/80 hover:!bg-white/15" />
                    <Button variant="ghost" size="sm" icon="trash" aria-label="删除环节" className="!text-white/80 hover:!bg-white/15" onClick={() => { if (sec.blocks.length === 0 || confirm('删除这个环节和里面的内容？')) { update(p => ({ ...p, sections: p.sections.filter(x => x.id !== sec.id) })); setActive(Math.max(0, i - 1)) } }} />
                  </div>
                )}
              </div>
              <div className="card mt-5 overflow-hidden">
                <BlockList section={sec} readOnly={readOnly} onChange={blocks => setSection(sec.id, x => ({ ...x, blocks }))} />
                {!readOnly && <button onClick={() => setAdding(sec.id)} className="w-full h-16 flex items-center justify-center gap-2 text-brand-ink font-bold border-t-2 border-dashed border-(--line) hover:bg-(--surface-2)"><Icon name="plus" size={22} strokeWidth={2.5} />添加内容</button>}
              </div>
              <section className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-[15px]">
                <div><span className="label">教学目标</span><div className="flex flex-wrap gap-2 mt-2">{s.objectives.length === 0 ? <span className="text-(--text-3)">加入活动后自动汇总</span> : s.objectives.map(o => <ObjectiveChip key={o.code} o={o} />)}</div></div>
                {s.materials.length > 0 && <div><span className="label">需要准备</span><ul className="mt-2 space-y-1">{s.materials.map(m => <li key={m} className="flex gap-2"><Icon name="check" size={18} strokeWidth={3} className="text-green shrink-0 mt-0.5" />{m}</li>)}</ul></div>}
              </section>
            </div>
          )
        })() : <p className="text-(--text-3)">加一个环节开始。</p>}
      </div>

      <AddSheet sectionId={adding} onClose={() => setAdding(null)} onAdd={addBlock} themeId={plan.themeId} />
    </>
  )
}

const UNITS = ['u1', 'u2', 'u3', 'u4', 'u5', 'u6']

/* ---------------------------------------------------------------- blocks */
function BlockList({ section, onChange, readOnly }: { section: Section; onChange: (b: Block[]) => void; readOnly: boolean }) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }))
  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e; if (!over || active.id === over.id) return
    const a = section.blocks.findIndex(b => b.id === active.id), b = section.blocks.findIndex(x => x.id === over.id)
    onChange(arrayMove(section.blocks, a, b))
  }
  if (section.blocks.length === 0) return <p className="px-5 py-6 text-(--text-3) text-center">这个环节还是空的</p>
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={section.blocks.map(b => b.id)} strategy={verticalListSortingStrategy}>
        <ul className="divide-y-2 divide-(--line)">
          {section.blocks.map(b => <BlockRow key={b.id} block={b} readOnly={readOnly}
            onChange={nb => onChange(section.blocks.map(x => x.id === b.id ? nb : x))}
            onRemove={() => onChange(section.blocks.filter(x => x.id !== b.id))} />)}
        </ul>
      </SortableContext>
    </DndContext>
  )
}

const BLOCK_ICON: Record<Block['kind'], FlatName> = { activity: 'moon', movement: 'music', 'theme-song': 'mic', note: 'note', link: 'link', custom: 'pen', prompt: 'eye' }
const BLOCK_LABEL: Record<Block['kind'], string> = { activity: '主题活动', movement: '律动音乐', 'theme-song': '主题歌', note: '笔记', link: '链接', custom: '自定义', prompt: '提示' }

function BlockRow({ block, onChange, onRemove, readOnly }: { block: Block; onChange: (b: Block) => void; onRemove: () => void; readOnly: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id, disabled: readOnly })
  const style = { transform: CSS.Transform.toString(transform), transition }
  return (
    <li ref={setNodeRef} style={style} className={cx('group flex gap-4 px-5 py-5 bg-white', isDragging && 'opacity-80 relative z-10 shadow-2xl rounded-[16px] border-2 border-brand-soft2')}>
      {!readOnly && <button className="shrink-0 text-(--line-dark) hover:text-(--text-2) cursor-grab active:cursor-grabbing self-start mt-2.5" aria-label="拖动排序" {...attributes} {...listeners}><Icon name="drag" strokeWidth={2.5} /></button>}
      <span className="shrink-0 self-start"><Flat name={BLOCK_ICON[block.kind]} size={44} /></span>
      <div className="min-w-0 flex-1"><BlockBody block={block} onChange={onChange} readOnly={readOnly} /></div>
      {!readOnly && <Button variant="ghost" size="sm" icon="x" aria-label="移除" onClick={onRemove} className="self-start opacity-0 group-hover:opacity-100 focus:opacity-100" />}
    </li>
  )
}

function BlockBody({ block, onChange, readOnly }: { block: Block; onChange: (b: Block) => void; readOnly: boolean }) {
  const label = <span className="label">{BLOCK_LABEL[block.kind]}</span>
  switch (block.kind) {
    case 'activity': {
      const a = content.activity(block.activityId)
      if (!a) return <div className="text-red">找不到活动 {block.activityId}</div>
      const hasSignals = !!a.signalSetId
      return (
        <div>
          {label}
          <div className="flex items-baseline gap-2 flex-wrap mt-0.5"><Link to={`/library/${a.id}`} className="font-bold text-[17px] text-(--text) hover:text-brand-ink">{a.title.zh}</Link><span className="text-[13px] text-(--text-3)">{a.level} · 建议 {a.minutes} 分钟</span></div>
          <div className="mt-3 flex flex-wrap gap-2">
            {a.segments.map(seg => {
              const on = block.segmentIds.includes(seg.id)
              return (
                <button key={seg.id} disabled={readOnly} aria-pressed={on} onClick={() => onChange({ ...block, segmentIds: on ? block.segmentIds.filter(x => x !== seg.id) : a.segments.map(s => s.id).filter(x => x === seg.id || block.segmentIds.includes(x)) })}
                  className={cx('inline-flex items-center gap-2 h-10 pl-3 pr-4 rounded-full border-2 text-[13px] font-bold transition-colors', on ? 'bg-brand-soft border-brand-soft2 text-brand-ink' : 'bg-white border-(--line) text-(--text-3)')}>
                  <Pulse bars={seg.bars} size="sm" color={on ? 'var(--color-brand)' : 'var(--color-line-dark)'} />{seg.name.zh}
                </button>
              )
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-6">
            <Toggle checked={block.narration} onChange={v => !readOnly && onChange({ ...block, narration: v })} label="旁白" />
            {hasSignals && <Toggle checked={block.signals} onChange={v => !readOnly && onChange({ ...block, signals: v })} label="信号" />}
          </div>
        </div>
      )
    }
    case 'movement': {
      const tracks = block.trackIds.map(id => content.track(id)).filter(Boolean)
      return <div>{label}<div className="mt-1.5 flex flex-wrap gap-2">{tracks.map(t => <Chip key={t!.id}><Pulse bars={t!.bars} size="sm" color="var(--color-ink-2)" />{t!.name.zh}</Chip>)}</div></div>
    }
    case 'theme-song': {
      const t = content.theme(block.themeId)
      return <div>{label}<div className="font-bold text-[17px] mt-0.5">《{t?.song.name}》<span className="text-[13px] text-(--text-3) ml-2 font-normal">{t?.song.by}</span></div></div>
    }
    case 'note':
      return <div>{label}{readOnly ? <p className="mt-1 whitespace-pre-wrap text-[17px]">{block.text}</p> : <Textarea value={block.text} placeholder="给自己的提醒" onChange={e => onChange({ ...block, text: e.target.value })} className="mt-2 min-h-16 text-[17px]" />}</div>
    case 'prompt': {
      const modes = { verbal: '口头', visual: '视觉', physical: '身体' } as const
      return (
        <div>
          <div className="flex items-center gap-2 flex-wrap">{label}
            {!readOnly && (['verbal', 'visual', 'physical'] as const).map(m => <Chip key={m} active={block.mode === m} onClick={() => onChange({ ...block, mode: m })}>{modes[m]}</Chip>)}
            {readOnly && <Chip>{modes[block.mode]}</Chip>}
          </div>
          {readOnly ? <p className="mt-1 text-[17px]">{block.text}</p> : <Input value={block.text} placeholder="问什么、画什么、做什么" onChange={e => onChange({ ...block, text: e.target.value })} className="mt-2" />}
        </div>
      )
    }
    case 'link':
      return (
        <div>{label}
          {readOnly ? <a href={block.url} target="_blank" rel="noreferrer" className="block mt-0.5">{block.title || block.url}</a> : (
            <div className="grid sm:grid-cols-[1fr_1.4fr] gap-2 mt-2">
              <Input value={block.title} placeholder="名称" onChange={e => onChange({ ...block, title: e.target.value })} />
              <Input value={block.url} placeholder="https://" onChange={e => onChange({ ...block, url: e.target.value })} />
            </div>
          )}
        </div>
      )
    case 'custom':
      return (
        <div>{label}
          {readOnly ? <><div className="font-bold text-[17px]">{block.title}</div><p className="text-(--text-2)">{block.text}</p></> : (
            <div className="space-y-2 mt-2">
              <Input value={block.title} placeholder="活动名称" onChange={e => onChange({ ...block, title: e.target.value })} />
              <Textarea value={block.text} placeholder="怎么做" onChange={e => onChange({ ...block, text: e.target.value })} className="min-h-16" />
              <Input value={block.materials.join('，')} placeholder="需要的材料，逗号分开" onChange={e => onChange({ ...block, materials: e.target.value.split(/[,，]/).map(x => x.trim()).filter(Boolean) })} />
            </div>
          )}
        </div>
      )
  }
}

/* ---------------------------------------------------------------- add sheet */
type Tab = 'activity' | 'movement' | 'more'
function AddSheet({ sectionId, onClose, onAdd, themeId }: { sectionId: string | null; onClose: () => void; onAdd: (sid: string, b: Block) => void; themeId?: string }) {
  const [tab, setTab] = useState<Tab>('activity')
  const [sel, setSel] = useState<Set<string>>(new Set())
  useEffect(() => { if (sectionId) { setTab('activity'); setSel(new Set()) } }, [sectionId])
  const tracks = content.tracks()
  const theme = useMemo(() => (themeId ? content.theme(themeId) : content.themes()[0]), [themeId])
  if (!sectionId) return null
  const sid = sectionId
  const pickActivity = (a: Activity) => onAdd(sid, { id: uid(), kind: 'activity', activityId: a.id, segmentIds: a.segments.map(s => s.id), narration: true, signals: !!a.signalSetId })
  const tabs: Array<[Tab, string]> = [['activity', '主题活动'], ['movement', '律动音乐'], ['more', '其他']]
  return (
    <Sheet open onClose={onClose} title="添加内容" width={720}>
      <div className="flex gap-2 mb-6">{tabs.map(([t, l]) => <Chip key={t} active={tab === t} onClick={() => setTab(t)} className="h-10 px-4 text-[15px]">{l}</Chip>)}</div>
      {tab === 'activity' && <ActivityBrowser compact onPick={pickActivity} pickLabel="加入" />}
      {tab === 'movement' && (
        <div>
          <TrackList tracks={tracks} selectable selected={sel} onToggleSelect={id => setSel(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })} />
          <div className="sticky bottom-0 pt-4 bg-white"><Button variant="primary" disabled={sel.size === 0} onClick={() => onAdd(sid, { id: uid(), kind: 'movement', trackIds: tracks.filter(t => sel.has(t.id)).map(t => t.id) })}>加入 {sel.size} 段</Button></div>
        </div>
      )}
      {tab === 'more' && (
        <div className="grid sm:grid-cols-2 gap-4">
          {theme && <AddCard icon="mic" title={`主题歌《${theme.song.name}》`} body="常驻按钮，歌词在抽屉里" onClick={() => onAdd(sid, { id: uid(), kind: 'theme-song', themeId: theme.id })} />}
          <AddCard icon="note" title="笔记" body="给自己的提醒" onClick={() => onAdd(sid, { id: uid(), kind: 'note', text: '' })} />
          <AddCard icon="eye" title="提示" body="口头、视觉或身体" onClick={() => onAdd(sid, { id: uid(), kind: 'prompt', mode: 'verbal', text: '' })} />
          <AddCard icon="link" title="链接" body="YouTube 或任何网页" onClick={() => onAdd(sid, { id: uid(), kind: 'link', url: '', title: '' })} />
          <AddCard icon="pen" title="自己的活动" body="你自己的乐器或方法" onClick={() => onAdd(sid, { id: uid(), kind: 'custom', title: '', text: '', materials: [] })} />
        </div>
      )}
    </Sheet>
  )
}
function AddCard({ icon, title, body, onClick }: { icon: FlatName; title: string; body: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="card card-press text-left p-5 flex gap-4 items-center" style={{ '--edge': 'var(--line)' } as React.CSSProperties}>
      <span className="shrink-0"><Flat name={icon} size={48} /></span>
      <span><span className="block font-bold text-[17px]">{title}</span><span className="block text-(--text-2) text-[13px]">{body}</span></span>
    </button>
  )
}
