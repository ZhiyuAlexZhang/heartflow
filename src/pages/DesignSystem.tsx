import { useState, type CSSProperties, type ReactNode } from 'react'
import { Bar, Button, Chip, Empty, Icon, Input, Mark, PageTitle, Pulse, Segmented, Stepper, Toggle, Wordmark, cx, type IconName } from '@/design'
import { FlatColor } from '@/design/FlatColor'

// The living styleguide for v0.7. Everything here is the real component or the real class, so this
// page cannot drift from the app. The reasoning is in docs/HeartFlow-v0.7.md.
const RAMP: Array<[string, string, string]> = [
  ['50', '#EEF7FE', '选中的底色'], ['100', '#D9EEFD', '轨道'], ['200', '#AEDBFA', '选中的描边'], ['300', '#79C4F6', '焦点环'],
  ['500', '#1899EE', '品牌色'], ['600', '#1283D1', '按钮的底边'], ['700', '#0D6AAB', '白底上的蓝字'], ['900', '#0A3B60', '遮罩'],
]
const GREYS: Array<[string, string]> = [['#22313F', '正文'], ['#56687A', '次要文字'], ['#8D9CAB', '禁用、待补'], ['#C8D2DC', '虚线描边'], ['#E2E8EE', '描边、轨道'], ['#F4F7FA', '输入框、悬停']]
const ICONS: IconName[] = ['route', 'music', 'settings', 'mic', 'playCircle', 'book', 'headphones', 'board', 'note', 'image', 'key', 'sparkle', 'clock', 'download', 'share', 'refresh', 'search', 'more']

export default function DesignSystem() {
  const [on, setOn] = useState(true)
  const [n, setN] = useState(8)
  const [seg, setSeg] = useState('L2')
  return (
    <div className="max-w-[760px]">
      <PageTitle title="设计系统" sub="一个蓝色。会按的、在播的才用它。" />

      <Section title="原则">
        <ul className="space-y-4">
          {[
            ['交互只用一个颜色。', '蓝色是品牌，也是唯一用在按钮和“正在播放”上的颜色。主题和角色不分配颜色，画面的色彩来自金幸老师的插画和主导航的图标。'],
            ['实心蓝只属于正在播放的那一段。', '上课时一眼就能找到它。没播的是白底，角色的核心音乐是浅蓝底。'],
            ['金色只标“重点”。', '绿色只表示完成和就绪，红色只表示删除。'],
            ['白底，2px 冷灰描边，不用阴影。', '能按的东西下面有 4px 底边，按下去会沉。卡片 16px 圆角，按钮 12 到 16px。'],
            ['一屏一个实心主按钮。', '其余是白底蓝字。按钮写动词，按下去发生什么就写什么。'],
            ['页面里的图标一套线条，一个颜色。', '只有左侧主导航用彩色插画图标，让菜单有辨识度。界面里不用表情符号。'],
          ].map(([h, b]) => (
            <li key={h} className="flex gap-3"><span className="mt-[9px] w-2 h-2 rounded-full bg-brand shrink-0" /><div><b className="font-extrabold text-(--text)">{h}</b> <span className="text-(--text-2)">{b}</span></div></li>
          ))}
        </ul>
      </Section>

      <Section title="标志">
        <div className="card p-6 flex flex-wrap items-center gap-x-10 gap-y-6">
          <Wordmark size="lg" />
          <Wordmark />
          <div className="rounded-[12px] bg-brand px-5 py-3"><span className="text-white text-[18px] leading-none tracking-[-0.01em]"><b className="font-black">HeartFlow</b> <span className="font-medium">for Teachers</span></span></div>
        </div>
        <p className="text-(--text-2) mt-3">标志只有文字，写在一行里：HeartFlow 用最粗的字重，for Teachers 用常规字重，都是品牌蓝。放在蓝底上时用白色。</p>
        <div className="card p-6 mt-4 flex items-end gap-4"><Mark size={72} /><Mark size={48} /><Mark size={32} /><Mark size={20} /></div>
        <p className="text-(--text-2) mt-3">主屏幕图标和浏览器标签页需要一个方形图形，用的是时值线：一条长的，两条一拍的，四条短的。它只出现在 App 图标上，界面里不用。</p>
      </Section>

      <Section title="颜色">
        <div className="card overflow-hidden">
          <div className="grid grid-cols-8">
            {RAMP.map(([step, hex]) => <div key={step} className="h-20" style={{ background: hex }} />)}
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-y-3 p-4">
            {RAMP.map(([step, hex, use]) => <div key={step} className="text-[12px] leading-snug"><b className="font-extrabold tnum">{step}</b><div className="text-(--text-2) tnum">{hex}</div><div className="text-(--text-2)">{use}</div></div>)}
          </div>
        </div>
        <div className="grid sm:grid-cols-3 gap-4 mt-4">
          {[['重点', '#FFC83D', '#E3A712', '#FFF6DA'], ['完成、就绪', '#22A862', '#1A8A4F', '#E4F6EC'], ['删除', '#E5484D', '#C6373C', '#FDECEC']].map(([name, a, b, c]) => (
            <div key={name} className="card overflow-hidden">
              <div className="h-12 flex"><div className="flex-[3]" style={{ background: a }} /><div className="flex-1" style={{ background: b }} /><div className="flex-1" style={{ background: c }} /></div>
              <div className="px-4 py-3"><b className="font-extrabold">{name}</b><div className="text-[12px] text-(--text-2) tnum">{a}</div></div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-3 mt-4">{GREYS.map(([hex, use]) => <div key={hex} className="flex items-center gap-2 text-[13px]"><span className="w-8 h-8 rounded-[8px] border-2 border-(--line)" style={{ background: hex }} /><span><b className="tnum font-bold">{hex}</b><br /><span className="text-(--text-2)">{use}</span></span></div>)}</div>
      </Section>

      <Section title="字体">
        <div className="card p-6">
          <h1>课程 HeartFlow 30 / 800</h1>
          <h2 className="mt-3">秋天的故事 Level 2 24 / 800</h2>
          <h3 className="mt-3">卡片标题 17 / 800</h3>
          <p className="mt-3">正文 15 / 500，行高 1.6。老师看着孩子，点一下，音乐就换。Teachers tap, the music follows.</p>
          <p className="mt-1 text-(--text-2)">次要文字 15 / 500，冷灰。</p>
          <div className="label mt-3">小标题 13 / 700</div>
          <div className="tnum text-[28px] font-black mt-3">12:34 <span className="text-[13px] font-bold text-(--text-2)">课堂时钟 28 / 900，等宽数字</span></div>
        </div>
        <p className="text-(--text-2) mt-3">英文和数字用 Nunito（随 App 打包，不依赖外网）。汉字用系统字体：iPad 和 Mac 上是苹方，Windows 上是微软雅黑。中文不加字距，不用斜体，小标题不用全大写。</p>
      </Section>

      <Section title="按钮">
        <div className="card p-6 space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" icon="play">开始上课</Button>
            <Button variant="secondary" icon="play">上课</Button>
            <Button variant="ghost">稍后</Button>
            <Button variant="danger">删除</Button>
            <Button variant="primary" disabled>不可用</Button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" size="sm">小</Button><Button variant="primary" size="md">中 48px</Button><Button variant="primary" size="lg">大 56px</Button>
            <Button variant="secondary" size="lg" icon="more" aria-label="更多" />
          </div>
          <div className="rounded-[14px] bg-brand p-4 flex items-center gap-3"><Button variant="onBrand" icon="play">上课</Button><span className="text-white/90 font-bold text-[13px]">蓝底上用白按钮</span></div>
        </div>
      </Section>

      <Section title="选择">
        <div className="card p-6 flex flex-wrap items-center gap-x-8 gap-y-5">
          <Segmented label="级别" value={seg} onChange={setSeg} options={[{ id: 'L2', label: 'Level 2', sub: 'Dalcroze II' }, { id: 'L3', label: 'Level 3', sub: 'RS I' }]} />
          <Toggle checked={on} onChange={setOn} label="蓝牙翻页笔" />
          <Stepper value={n} onChange={setN} suffix="分钟" />
          <div className="flex gap-2"><Chip onClick={() => {}} active>三拍子</Chip><Chip onClick={() => {}}>四拍子</Chip><Chip>Level 2</Chip></div>
        </div>
        <div className="mt-4 max-w-sm"><Input placeholder="输入框：冷灰底，聚焦时变白" /></div>
      </Section>

      <Section title="课程里的主题">
        <div className="unit is-current">
          <div className="unit-head">
            <img src="img/autumn-story/cover.jpg" alt="" className="unit-cover" />
            <div className="min-w-0 flex-1"><div className="text-[13px] font-bold text-white/85">主题 2　Autumn Story</div><h2 className="text-[22px] mt-0.5">秋天的故事</h2><div className="text-[14px] font-semibold text-white/90 mt-0.5">短短长乐句</div></div>
            <Button variant="onBrand" icon="play">上课</Button>
          </div>
          <ol className="track">
            <li><span className="disc is-solid"><Icon name="mic" size={30} strokeWidth={2.25} /></span><b className="text-[13px] font-extrabold">主题歌</b></li>
            <li><span className="disc"><img src="img/autumn-story/leaf.png" alt="" /></span><b className="text-[13px] font-extrabold">秋叶</b></li>
            <li><span className="disc"><img src="img/autumn-story/squirrel.png" alt="" /></span><b className="text-[13px] font-extrabold">松鼠</b></li>
            <li><span className="disc is-solid"><Icon name="headphones" size={30} strokeWidth={2.25} /></span><b className="text-[13px] font-extrabold">听辨</b></li>
          </ol>
        </div>
        <p className="text-(--text-2) mt-3">封面取自歌词单上的插画。轨道上的圆片按教学顺序排：主题歌，角色，最后是听辨。蓝色标题只给上次上到的那个主题。</p>
      </Section>

      <Section title="一段音乐的四种状态">
        <div className="grid sm:grid-cols-2 gap-4">
          <State label="待补：还没有录音" cls="border-dashed border-(--line-dark) bg-(--surface-2) text-(--text-3)" chip="bg-(--line)" icon="clock" name="小松鼠扒土" sub="待补" />
          <State label="平常：白底" cls="btn2d border-(--line) bg-white" chip="bg-blue-50 text-brand-ink" icon="play" name="幽灵旋转" sub="循环" />
          <State label="角色的核心音乐：浅蓝底" cls="btn2d border-blue-200 !bg-blue-50" edge="var(--color-blue-200)" chip="bg-white text-brand-ink" icon="play" name="幽灵歌声" sub="歌声 + 音乐 · 0:20" star />
          <State label="正在播放：实心蓝" cls="btn3d border-brand bg-brand text-white" edge="var(--color-brand-dark)" chip="bg-white/20 text-white" icon="pause" name="幽灵飘" sub="循环" live />
        </div>
      </Section>

      <Section title="时值线和进度">
        <div className="card p-6 space-y-5">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            <Pulse bars={['l']} size="lg" /><Pulse bars={['m', 'm']} size="lg" /><Pulse bars={['s', 's', 's', 's']} size="lg" color="var(--color-brand)" live />
          </div>
          <Bar value={0.62} />
          <Bar value={1} fill="var(--color-green)" />
        </div>
      </Section>

      <Section title="图标">
        <div className="card p-5 flex flex-wrap gap-2">
          {ICONS.map(i => <span key={i} title={i} className="w-12 h-12 rounded-[12px] bg-blue-50 text-brand-ink grid place-items-center"><Icon name={i} size={24} strokeWidth={2.25} /></span>)}
        </div>
      </Section>

      <Section title="主导航的图标">
        <div className="rounded-[16px] border-2 border-side-line bg-side p-5 flex flex-wrap gap-5">
          {(['flag', 'book', 'music', 'settings'] as const).map(i => <FlatColor key={i} name={i} size={36} />)}
        </div>
        <p className="text-(--text-2) mt-3">彩色、实心、36px，只用在左侧菜单和手机底部导航。</p>
      </Section>

      <Section title="空状态">
        <div className="card"><Empty icon="book" title="还没有教案" body="从模板复制一份，或者从空白开始。" action={<Button variant="primary" icon="plus">新建教案</Button>} /></div>
      </Section>

      <Section title="中文怎么写">
        <ul className="space-y-3 text-(--text-2)">
          <li><b className="text-(--text) font-extrabold">导航 2 到 4 个字，名词。</b> 课程、律动音乐、设置。</li>
          <li><b className="text-(--text) font-extrabold">按钮动词开头，不超过 5 个字。</b> 开始上课、继续上课、下载全部。按钮写什么，完成后的提示就写什么。</li>
          <li><b className="text-(--text) font-extrabold">用老师的词。</b> 上课、角色、主题歌、听辨、待补。不写“播放列表”“资源”。</li>
          <li><b className="text-(--text) font-extrabold">中英数字之间留一个空格。</b> 45 分钟、Level 2、89 BPM。</li>
          <li><b className="text-(--text) font-extrabold">说明写成一句完整的话。</b> 出了问题就说发生了什么、怎么办，不道歉，不含糊。</li>
        </ul>
      </Section>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="mb-12"><h2 className="text-[20px] mb-4">{title}</h2>{children}</section>
}

function State({ label, cls, chip, icon, name, sub, edge, star, live }: { label: string; cls: string; chip: string; icon: IconName; name: string; sub: string; edge?: string; star?: boolean; live?: boolean }) {
  return (
    <div>
      <div className="label mb-2">{label}</div>
      <div style={{ '--edge': edge ?? 'var(--line)' } as CSSProperties} className={cx('relative min-h-[64px] flex items-center gap-3 rounded-[18px] border-2 pl-2 pr-4 py-2', cls)}>
        <span className={cx('w-11 h-11 shrink-0 rounded-full grid place-items-center', chip)}><Icon name={icon} size={20} strokeWidth={2.5} /></span>
        <span className="min-w-0 flex-1"><span className="block font-extrabold text-[16px] leading-snug">{name}</span><span className={cx('block text-[13px] font-bold mt-0.5', live ? 'text-white/85' : 'opacity-70')}>{sub}</span></span>
        {star && <span className="absolute -top-3 -right-2 h-6 px-2 rounded-full bg-gold text-gold-ink text-[12px] font-extrabold inline-flex items-center shadow-[0_2px_0_var(--color-gold-dark)]">重点</span>}
      </div>
    </div>
  )
}
