import { useState } from 'react'
import { Bar, Button, Chip, Empty, Input, ObjectiveChip, PageTitle, Pulse, SectionBar, Stepper, Textarea, Toggle, Wordmark } from '@/design'
import { content } from '@/content'
import { SignalArt } from './SignalArt'

// The living styleguide. Everything here is the real component.
export default function DesignSystem() {
  const [on, setOn] = useState(true)
  const [n, setN] = useState(8)
  return (
    <div className="max-w-[760px]">
      <PageTitle title="设计系统" sub="一个颜色，白和灰做其余的事。" />

      <Section title="原则">
        <ol className="space-y-4">
          {[
            ['一个品牌色。', '天蓝只出现在能按的东西和正在播放的东西上。绿色只表示下一步和完成，红色只表示删除，黄色只做便签底色。'],
            ['白底，2px 浅灰描边，不堆阴影。', '卡片 16px 圆角；按钮是色块加 4px 底影，按下沉 4px；白底按钮 2px 描边加 4px 浅灰底影。'],
            ['一屏一个主按钮。', '其余都是白底蓝字。'],
            ['标题重，正文轻。', '标题 700，正文 400 灰色，小标签 13px 700 浅灰。'],
            ['一张卡片一件事。', '标题、一行说明、一个图或条、一个动作。'],
            ['插画是 Xing 的。', '放在白底或暖色底上，不裁切，不放在饱和色块上。'],
          ].map(([h, b], i) => (
            <li key={i} className="flex gap-4"><span className="shrink-0 w-9 h-9 rounded-full bg-(--surface-2) text-(--text-2) font-bold grid place-items-center tnum">{i + 1}</span><div><b className="font-bold">{h}</b><div className="text-(--text-2)">{b}</div></div></li>
          ))}
        </ol>
      </Section>

      <Section title="中文怎么写">
        <ul className="space-y-3 text-(--text-2)">
          <li><b className="text-(--text)">导航 2–4 个字，名词。</b> 我的教案、素材库、律动音乐。界面里不放英文大写标签。</li>
          <li><b className="text-(--text)">按钮动词开头，不超过 5 个字。</b> 开始上课、新建教案、加入教案、下一步。</li>
          <li><b className="text-(--text)">用老师的词。</b> 教案不叫“课程”，备课 / 上课不叫“准备 / 演示”。</li>
          <li><b className="text-(--text)">中英数字之间留一个空格。</b> 45 分钟、Level 2、89 BPM。</li>
          <li><b className="text-(--text)">只用全角标点。</b> 分隔用「 · 」。页面副标题一行以内，不超过 18 个字。</li>
          <li><b className="text-(--text)">正文 15px、行高 1.6。</b> 中文不加字距、不用斜体。英文和数字用圆体（Nunito），汉字落到系统黑体。</li>
        </ul>
      </Section>

      <Section title="颜色">
        <div className="grid grid-cols-2 gap-4">
          {[['品牌 · 天蓝', '#0EA5E9', '#0A7FB8', '#E0F2FE'], ['下一步 · 绿', '#5BB318', '#4C9A12', '#E6F5D6'], ['删除 · 红', '#EA4B4B', '#C93A3A', '#FDE8E8'], ['便签 · 黄', '#FFF8DB', '#F5C400', '#FFF4E6']].map(([name, a, b, c]) => (
            <div key={name} className="card overflow-hidden">
              <div className="h-16 flex"><div className="flex-[3]" style={{ background: a }} /><div className="flex-1" style={{ background: b }} /><div className="flex-1" style={{ background: c }} /></div>
              <div className="p-4"><b className="font-bold">{name}</b><div className="text-[13px] text-(--text-3) tnum">{a} · {b} · {c}</div></div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 mt-4">{[['#4B4B4B', '正文'], ['#777777', '次要'], ['#AFAFAF', '标签、禁用'], ['#E5E5E5', '描边、轨道'], ['#F7F7F7', '输入框底']].map(([hex, use]) => <div key={hex} className="card flex items-center gap-3 p-2 pr-4"><span className="w-10 h-10 rounded-[10px] border-2 border-(--line)" style={{ background: hex }} /><span className="text-[13px]"><b>{hex}</b><br /><span className="text-(--text-2)">{use}</span></span></div>)}</div>
      </Section>

      <Section title="字体">
        <div className="card p-6">
          <h1>嫦娥奔月 HeartFlow 32 / 700</h1>
          <h2 className="mt-3">备课 · 上课 · 素材库 22 / 700</h2>
          <h3 className="mt-3">卡片标题 19 / 700</h3>
          <p className="mt-3">正文 15 / 400。老师看着孩子，点出脉搏，音乐跟着走。Teachers watch the children and tap the pulse.</p>
          <p className="mt-1 text-(--text-2)">次要文字 15 / 400 灰。</p>
          <div className="label mt-3">小标签 13 / 700</div>
          <div className="tnum text-[40px] font-extrabold mt-3">12:34</div>
        </div>
      </Section>

      <Section title="按钮">
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="primary">开始上课</Button>
          <Button variant="success">下一步</Button>
          <Button variant="secondary" icon="layers">素材库</Button>
          <Button variant="secondary" icon="edit" aria-label="编辑" />
          <Button variant="danger">删除</Button>
          <Button variant="ghost" icon="x" aria-label="关闭" />
          <Button variant="primary" size="sm">小</Button>
          <Button variant="primary" size="xl">课堂</Button>
          <Button variant="primary" disabled>不可用</Button>
        </div>
      </Section>

      <Section title="标签">
        <div className="flex flex-wrap gap-2">{content.objectives().slice(0, 9).map(o => <ObjectiveChip key={o.code} o={o} />)}</div>
        <div className="flex flex-wrap gap-2 mt-4"><Chip active onClick={() => {}}>选中</Chip><Chip onClick={() => {}}>未选</Chip><Chip>只读</Chip></div>
        <p className="text-[13px] text-(--text-3) mt-3">标签永远白底灰边。类别用 6px 圆点表示，不用底色。</p>
      </Section>

      <Section title="节奏条">
        <div className="card p-6 grid sm:grid-cols-3 gap-6">
          {([['l'], ['m'], ['s', 's'], ['m', 'm', 'm'], ['m', 's', 's'], ['m', 'm', 'm', 'm']] as const).map((b, i) => (
            <div key={i} className="flex items-center gap-4"><Pulse bars={[...b]} size="lg" live={i % 2 === 1} beatMs={680} color={i % 2 === 1 ? 'var(--color-brand)' : undefined} /><span className="text-[13px] text-(--text-2)">{b.map(x => ({ l: '长', m: '一拍', s: '短' })[x]).join(' ')}</span></div>
          ))}
        </div>
      </Section>

      <Section title="进度">
        <div className="space-y-4"><Bar value={0.35} /><Bar value={0.7} fill="var(--color-green)" /><SectionBar parts={[8, 15, 15, 7]} filled={0.4} fill="var(--color-green)" /></div>
      </Section>

      <Section title="信号图">
        <div className="flex gap-4">{(['moon', 'meteor', 'cloud', 'sparkle'] as const).map(k => <div key={k} className="w-28 h-28 card p-3"><SignalArt kind={k} /></div>)}</div>
      </Section>

      <Section title="表单">
        <div className="grid sm:grid-cols-2 gap-4">
          <Input placeholder="教案标题" defaultValue="中秋节 · 嫦娥与玉兔" />
          <div className="flex items-center gap-5"><Stepper value={n} onChange={setN} suffix="分" /><Toggle checked={on} onChange={setOn} label="旁白" /></div>
          <Textarea placeholder="给自己的提醒" className="sm:col-span-2" defaultValue="先走再跑，不说名字。音乐停，孩子停。" />
        </div>
      </Section>

      <Section title="空状态">
        <div className="card"><Empty title="还没有教案" body="从模板复制一份，或者从空白开始。" action={<Button variant="primary">新建教案</Button>} /></div>
      </Section>

      <Section title="标识">
        <div className="card p-6 flex flex-wrap items-center gap-10"><Wordmark size="lg" /><Wordmark /><Wordmark size="sm" /></div>
      </Section>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="mb-12"><h2 className="mb-4">{title}</h2>{children}</section>
}
