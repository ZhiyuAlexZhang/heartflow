import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Icon, PageTitle, Toggle, useToast } from '@/design'
import { Flat } from '@/design/Flat'
import { getEngine, useEngineState } from '@/audio/useEngine'
import { usePlans, planRepo } from '@/plans/repo'

// 设置: the few preferences a teacher actually changes, plus housekeeping.
const KEY = 'hf.settings.v1'
type Prefs = { signalMode: 'duck' | 'pause'; narrationDefault: boolean; clicker: boolean; showPlans: boolean }
const DEFAULTS: Prefs = { signalMode: 'duck', narrationDefault: true, clicker: true, showPlans: false }
export function loadPrefs(): Prefs { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return DEFAULTS } }

export default function Settings() {
  const [prefs, setPrefs] = useState<Prefs>(loadPrefs)
  const engine = getEngine()
  const es = useEngineState()
  const toast = useToast()
  const plans = usePlans().filter(p => !p.isTemplate)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(prefs)) } catch { /* ignore */ } engine.setMode(prefs.signalMode); window.dispatchEvent(new Event('hf-prefs')) }, [prefs, engine])

  const clearPlans = async () => { if (!confirm('删除所有自己的教案？模板会保留。')) return; for (const p of plans) await planRepo.remove(p.id); toast('已清空') }

  return (
    <div className="max-w-[640px]">
      <PageTitle title="设置" />

      <Section icon="music" title="课堂">
        <Row label="信号响起时" hint="减弱：主音乐变轻后恢复。暂停：主音乐停下，信号结束后从原处继续。">
          <div className="flex gap-2">
            {(['duck', 'pause'] as const).map(m => <button key={m} onClick={() => setPrefs(p => ({ ...p, signalMode: m }))} className={`h-11 px-4 rounded-full border-2 font-bold text-[15px] ${prefs.signalMode === m ? 'bg-brand-soft border-brand-soft2 text-brand' : 'border-(--line) text-(--text-2)'}`}>{m === 'duck' ? '减弱' : '暂停'}</button>)}
          </div>
        </Row>
                <Row label="新加入的活动默认打开旁白"><Toggle checked={prefs.narrationDefault} onChange={v => setPrefs(p => ({ ...p, narrationDefault: v }))} /></Row>
        <Row label="蓝牙翻页笔" hint="空格暂停，左右键切换这个角色的音乐，[ ] 切换角色，数字键直接选角色。"><Toggle checked={prefs.clicker} onChange={v => setPrefs(p => ({ ...p, clicker: v }))} /></Row>
      </Section>

      <Section icon="mic" title="音频">
        <Row label="已加载的音乐" hint={es.missing.length ? `${es.missing.length} 个文件没有加载成功` : '全部正常'}><span className="tnum font-bold">{es.ready ? '就绪' : '加载中'}</span></Row>
        <Row label="旁白录音" hint="放进 audio/narration/，文件名见文档。"><span className="tnum font-bold">0 / 35</span></Row>
      </Section>

      <Section icon="book" title="教案">
        <Row label="显示“我的教案”" hint="测试中。第一版以课程和思维导图为主，教案先收起来。"><Toggle checked={prefs.showPlans} onChange={v => setPrefs(p => ({ ...p, showPlans: v }))} /></Row>
        <Row label="我的教案" hint="保存在这台设备的浏览器里。"><span className="tnum font-bold">{plans.length} 份</span></Row>
        <Row label="清空自己的教案"><Button variant="secondary" size="sm" onClick={clearPlans} className="!text-red">清空</Button></Row>
      </Section>

      <Section icon="settings" title="关于">
        <Row label="HeartFlow for Teachers" hint="v0.6 · 课程路径 + 思维导图课堂"><Link to="/design" className="inline-flex items-center gap-1 text-[15px]">设计系统<Icon name="chevronRight" size={16} strokeWidth={3} /></Link></Row>
      </Section>
    </div>
  )
}

function Section({ icon, title, children }: { icon: 'music' | 'mic' | 'book' | 'settings'; title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <div className="flex items-center gap-3 mb-3"><Flat name={icon} size={32} /><h2 className="text-[19px]">{title}</h2></div>
      <div className="card divide-y-2 divide-(--line)">{children}</div>
    </section>
  )
}
function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 px-5 py-4">
      <div className="min-w-0 flex-1"><div className="font-bold text-[15px]">{label}</div>{hint && <div className="text-[13px] text-(--text-3) mt-0.5">{hint}</div>}</div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}
