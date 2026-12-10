import { Link, useNavigate } from 'react-router-dom'
import { Bar, Button, Icon, cx } from '@/design'
import { Flat, type FlatName } from '@/design/Flat'
import { Sticker, Sky } from '@/design/Scene'
import { blankPlan, duplicatePlan, planRepo, usePlans } from '@/plans/repo'
import { planMinutes, type Block, type Plan } from '@/plans/types'
import { summarize } from '@/plans/summary'
import { content } from '@/content'

// Home is the next lesson drawn as a path: one colored band per section, one 3D node per step,
// a finish node at the end. Tapping a node starts class mode at that step.
export default function Home() {
  const plans = usePlans()
  const nav = useNavigate()
  const mine = plans.filter(p => !p.isTemplate)
  const templates = plans.filter(p => p.isTemplate)
  const next = mine[0]
  const summary = next ? summarize(next) : null

  const createBlank = async () => { const p = blankPlan(); await planRepo.save(p); nav(`/plans/${p.id}`) }
  const useTemplate = async (t: Plan) => { const p = duplicatePlan(t); await planRepo.save(p); nav(`/plans/${p.id}`) }

  return (
    <div className="lg:grid lg:grid-cols-[1fr_368px] lg:gap-12 items-start">
      <div className="min-w-0 max-w-[600px]">
        {next ? <LessonPath plan={next} /> : (
          <div className="card p-8 text-center">
            <Sticker src="img/change-zou.png" size={220} tone="u3" className="mx-auto" />
            <h1 className="mt-5">今天上什么课？</h1>
            <p className="text-(--text-2) mt-2">从一个模板开始。</p>
          </div>
        )}

        <div className="flex items-center justify-between mt-16 mb-5">
          <h2>{next ? '其他教案' : '模板'}</h2>
          <Button variant="secondary" size="sm" onClick={createBlank}>新建教案</Button>
        </div>
        <ul className="grid grid-cols-2 gap-4">
          {(next ? mine.slice(1) : []).map(p => <PlanTile key={p.id} plan={p} />)}
          {templates.map((t, i) => <PlanTile key={t.id} plan={t} tone={['u2', 'u4', 'u1', 'u6'][i % 4]} onUse={() => useTemplate(t)} />)}
        </ul>
      </div>

      <aside className="hidden lg:block space-y-4 sticky top-12">
        {next && (
          <section className="card p-5">
            <div className="flex items-center gap-4">
              <Sticker src="img/yutu-tiao.png" size={88} tone="u1" />
              <div className="min-w-0 flex-1">
                <div className="label">下一节课</div>
                <div className="font-bold text-[17px] leading-snug truncate">{next.title}</div>
                <div className="text-(--text-2) text-[15px] tnum">{planMinutes(next)} 分钟 · {next.sections.length} 个环节</div>
              </div>
            </div>
            <Link to={`/class/${next.id}`} className="block mt-4"><Button variant="primary" className="w-full">开始上课</Button></Link>
          </section>
        )}
        {summary && summary.materials.length > 0 && (
          <section className="card p-5">
            <div className="flex items-center gap-3 mb-3"><Flat name="check" size={32} /><h3>上课要带</h3></div>
            <ul className="space-y-2.5">{summary.materials.map(m => <li key={m} className="flex items-center gap-3 text-[15px]"><span className="w-6 h-6 rounded-[8px] border-2 border-(--line) shrink-0" />{m}</li>)}</ul>
          </section>
        )}
        <section className="card p-5">
          <div className="flex items-center gap-3 mb-2"><Flat name="mic" size={32} /><h3>旁白录音</h3></div>
          <div className="flex items-baseline justify-between"><span className="text-(--text-2) text-[15px]">已录</span><span className="tnum font-bold text-[19px]">0 / 35</span></div>
          <Bar value={0} className="mt-2" fill="var(--color-u4)" />
          <p className="text-[13px] text-(--text-3) mt-2">录音到位后，旁白按钮会自动出现。</p>
        </section>
        <section className="card p-5">
          <div className="flex items-center gap-3 mb-3"><Flat name="cards" size={32} /><h3>素材库</h3></div>
          <Stat label="主题活动" value={content.activities().length} to="/library" />
          <Stat label="律动音乐" value={content.tracks().length} to="/library/movement" />
        </section>
      </aside>
    </div>
  )
}

const UNITS = ['u1', 'u2', 'u3', 'u4', 'u5', 'u6']
const BLOCK_FLAT: Record<Block['kind'], FlatName> = { activity: 'moon', movement: 'music', 'theme-song': 'mic', note: 'note', link: 'link', custom: 'pen', prompt: 'eye' }
const ART = ['img/change-piao.png', 'img/yutu-kan.png', 'img/change-tiaowu.png', 'img/yutu-daoyao.png', 'img/change-zou.png', 'img/yutu-tiao.png']

function LessonPath({ plan }: { plan: Plan }) {
  let stepIndex = 0
  let artIndex = 0
  const totalSteps = plan.sections.reduce((n, s) => n + s.blocks.length, 0)
  return (
    <div>
      {plan.sections.map((sec, si) => {
        const u = UNITS[si % UNITS.length]
        const style = { '--u': `var(--color-${u})`, '--u-dark': `var(--color-${u}-dark)` } as React.CSSProperties
        const first = si === 0
        const last = si === plan.sections.length - 1
        return (
          <section key={sec.id} style={style} className={cx(si > 0 && 'mt-6')}>
            <div className="band px-6 py-5 flex items-center justify-between gap-4">
              <div>
                <div className="text-[13px] font-bold opacity-85 tnum">环节 {si + 1} · {sec.minutes} 分钟</div>
                <h2 className="text-white text-[24px] mt-0.5">{sec.title}</h2>
              </div>
              <Link to={`/plans/${plan.id}`} className="shrink-0 h-12 px-5 rounded-[14px] border-2 border-white/60 text-white font-bold text-[15px] inline-flex items-center gap-2 hover:bg-white/10 hover:no-underline"><Icon name="edit" size={18} strokeWidth={2.5} />编辑</Link>
            </div>

            <ol className="relative flex flex-col items-center gap-8 pt-10 pb-6">
              <Sky seed={si} />
              {sec.blocks.length === 0 && <li className="text-(--text-3) relative">这个环节还是空的</li>}
              {sec.blocks.map((b, bi) => {
                const idx = stepIndex++
                const offset = [0, -64, -96, -64, 0, 64, 96, 64][idx % 8]
                const current = first && bi === 0
                const art = idx % 2 === 1 ? ART[artIndex++ % ART.length] : null
                const label = blockLabel(b)
                return (
                  <li key={b.id} className="relative" style={{ transform: `translateX(${offset}px)` }}>
                    {current && <div className="bubble absolute -top-[54px] left-1/2 -translate-x-1/2 text-(--u) whitespace-nowrap text-[15px] animate-bounce">开始</div>}
                    <Link to={`/class/${plan.id}?step=${idx}`} aria-label={label} className={cx('node', current && 'is-current')} style={{ width: 80, height: 80 }}><Flat name={BLOCK_FLAT[b.kind]} size={44} tone="white" /></Link>
                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 text-[13px] font-bold text-(--text-2) whitespace-nowrap">{label}</div>
                    {art && <div className="pointer-events-none absolute top-1/2 -translate-y-1/2" style={offset <= 0 ? { left: 'calc(100% + 72px)' } : { right: 'calc(100% + 72px)' }}><Sticker src={art} size={132} tone={u} /></div>}
                  </li>
                )
              })}
              {last && (
                <li className="relative mt-2">
                  <Link to={`/class/${plan.id}?step=${Math.max(0, totalSteps - 1)}`} aria-label="下课" className="node" style={{ width: 80, height: 80 }}><Flat name="trophy" size={44} tone="white" /></Link>
                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 text-[13px] font-bold text-(--text-2) whitespace-nowrap">下课</div>
                </li>
              )}
            </ol>
          </section>
        )
      })}
    </div>
  )
}

function blockLabel(b: Block): string {
  switch (b.kind) {
    case 'activity': return content.activity(b.activityId)?.title.zh ?? '活动'
    case 'movement': return '律动音乐'
    case 'theme-song': return '主题歌'
    case 'note': return '笔记'
    case 'prompt': return '提示'
    case 'link': return b.title || '链接'
    case 'custom': return b.title || '自己的活动'
  }
}

function Stat({ label, value, to }: { label: string; value: number | string; to: string }) {
  return (
    <Link to={to} className="flex items-center justify-between py-1.5 text-(--text) hover:no-underline">
      <span className="text-[15px]">{label}</span>
      <span className="inline-flex items-center gap-1 tnum font-bold text-[17px] text-brand-ink">{value}<Icon name="chevronRight" size={16} strokeWidth={3} /></span>
    </Link>
  )
}

function PlanTile({ plan, onUse, tone = 'u3' }: { plan: Plan; onUse?: () => void; tone?: string }) {
  const theme = plan.themeId ? content.theme(plan.themeId) : undefined
  const art = theme ? content.activity(theme.activityIds[plan.id.length % theme.activityIds.length])?.segments.find(s => s.img)?.img : undefined
  const style = { '--u': `var(--color-${tone})`, '--u-dark': `var(--color-${tone}-dark)` } as React.CSSProperties
  const inner = (
    <>
      <div className="band h-[140px] grid place-items-center overflow-hidden">{art && <img src={art} alt="" className="h-[116px] drop-shadow-[0_6px_0_rgba(0,0,0,0.12)]" />}</div>
      <div className="px-4 pt-4 pb-1">
        <div className="font-bold text-[17px] leading-snug truncate">{plan.title}</div>
        <div className="text-(--text-2) text-[13px] mt-0.5 truncate">{plan.subtitle ?? `${planMinutes(plan)} 分钟 · ${plan.sections.length} 个环节`}</div>
      </div>
    </>
  )
  return (
    <li style={style} className="card p-3 flex flex-col">
      {plan.isTemplate ? inner : <Link to={`/plans/${plan.id}`} className="text-(--text) hover:no-underline">{inner}</Link>}
      <div className="px-1 pb-1 mt-3">
        {plan.isTemplate ? <Button variant="secondary" className="w-full" onClick={onUse}>用这个模板</Button> : <Link to={`/class/${plan.id}`} className="block"><Button variant="primary" className="w-full">开始上课</Button></Link>}
      </div>
    </li>
  )
}
