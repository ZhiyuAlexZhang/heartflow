import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bar, Button, Icon, PageTitle, Segmented, Toggle, useToast, type IconName } from '@/design'
import { getEngine, useEngineState } from '@/audio/useEngine'
import { usePlans, planRepo } from '@/plans/repo'
import { APP_VERSION, allAudioFiles, canStore, clearStored, persist, store, useInstall, useOnline, useStored } from '@/lib/offline'

// 设置: the few preferences a teacher actually changes, getting the app onto the device, and housekeeping.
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
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(prefs)) } catch { /* private mode */ } engine.setMode(prefs.signalMode); window.dispatchEvent(new Event('hf-prefs')) }, [prefs, engine])

  const clearPlans = async () => { if (!confirm('删除所有自己的教案？模板会保留。')) return; for (const p of plans) await planRepo.remove(p.id); toast('已清空教案') }

  return (
    <div className="max-w-[680px]">
      <PageTitle title="设置" />

      <Section icon="download" title="离线使用">
        <Install />
        <Downloads />
      </Section>

      <Section icon="music" title="课堂">
        <Row label="信号响起时" hint="减弱：主音乐变轻后恢复。暂停：主音乐停下，信号结束后从原处继续。">
          <Segmented label="信号响起时" size="sm" value={prefs.signalMode} onChange={m => setPrefs(p => ({ ...p, signalMode: m }))} options={[{ id: 'duck', label: '减弱' }, { id: 'pause', label: '暂停' }]} />
        </Row>
        <Row label="蓝牙翻页笔和键盘" hint="空格暂停，左右键切换这个角色的音乐，[ ] 切换角色，数字键直接选角色。"><Toggle checked={prefs.clicker} onChange={v => setPrefs(p => ({ ...p, clicker: v }))} /></Row>
        <Row label="音频引擎" hint={es.missing.length ? `${es.missing.length} 个文件没有加载成功` : '音乐文件全部正常'}>
          <span className="inline-flex items-center gap-1.5 font-bold text-[14px]"><span className={`w-2 h-2 rounded-full ${es.ready ? 'bg-green' : 'bg-gold-dark'}`} />{es.ready ? '就绪' : '加载中'}</span>
        </Row>
      </Section>

      <Section icon="book" title="教案">
        <Row label="显示“我的教案”" hint="测试中。第一版以课程和思维导图为主，教案先收起来。"><Toggle checked={prefs.showPlans} onChange={v => setPrefs(p => ({ ...p, showPlans: v }))} /></Row>
        {prefs.showPlans && (
          <>
            <Row label="新加入的活动默认打开旁白"><Toggle checked={prefs.narrationDefault} onChange={v => setPrefs(p => ({ ...p, narrationDefault: v }))} /></Row>
            <Row label="我的教案" hint="保存在这台设备的浏览器里。"><span className="tnum font-bold">{plans.length} 份</span></Row>
            <Row label="清空自己的教案" hint="模板会保留。"><Button variant="secondary" size="sm" onClick={clearPlans} className="!text-red">清空教案</Button></Row>
          </>
        )}
      </Section>

      <Section icon="info" title="关于">
        <Row label="HeartFlow for Teachers" hint={`版本 ${APP_VERSION}`}><Link to="/design" className="inline-flex items-center gap-1 text-[14px]">设计系统<Icon name="chevronRight" size={16} strokeWidth={3} /></Link></Row>
        <Row label="音乐和图片" hint="版权所有 © Musixing LLC。仅供 HeartFlow 教师上课使用，请勿复制或分享。"><span /></Row>
      </Section>
    </div>
  )
}

/** Getting the app onto the home screen. Chrome and Edge can be asked; iPad Safari has to be shown how. */
function Install() {
  const inst = useInstall()
  const toast = useToast()
  if (inst.standalone) return <Row label="安装到这台设备" hint="已经安装。从主屏幕或程序坞打开 HeartFlow。"><Done>已安装</Done></Row>
  if (inst.canPrompt) return (
    <Row label="安装到这台设备" hint="像普通 App 一样从桌面打开，全屏上课。">
      <Button variant="primary" size="sm" onClick={async () => { if (await inst.prompt()) toast('已安装') }}>安装</Button>
    </Row>
  )
  return (
    <Row label="安装到这台设备" hint={inst.ios ? '在 Safari 里点分享按钮，再选“添加到主屏幕”。之后从主屏幕打开，全屏上课。' : '用 Chrome 或 Edge 打开这个页面，在地址栏右侧点“安装”。'}>
      <span className="w-10 h-10 rounded-[10px] bg-blue-50 text-brand-ink grid place-items-center"><Icon name={inst.ios ? 'share' : 'download'} size={20} strokeWidth={2.25} /></span>
    </Row>
  )
}

/** Audio for offline classes. Played music is kept automatically; this fetches the rest. */
function Downloads() {
  const files = useRef(allAudioFiles()).current
  const online = useOnline()
  const toast = useToast()
  const [bump, setBump] = useState(0)
  const stored = useStored(files, bump)
  const [busy, setBusy] = useState<{ done: number; total: number } | null>(null)
  const abort = useRef<AbortController | null>(null)
  useEffect(() => () => abort.current?.abort(), [])

  if (!canStore()) return <Row label="音乐" hint="这个浏览器不能离线保存音乐。请用 Safari、Chrome 或 Edge 打开。"><span /></Row>

  const start = async () => {
    abort.current = new AbortController()
    setBusy({ done: 0, total: files.length })
    await persist()
    const failed = await store(files, (done, total) => setBusy({ done, total }), abort.current.signal)
    const stopped = abort.current.signal.aborted
    setBusy(null); setBump(b => b + 1)
    toast(stopped ? '已停止下载' : failed.length ? `${failed.length} 段没有下载成功，联网后再试一次` : '全部音乐已下载，可以离线上课')
  }
  const clear = async () => { if (!confirm('清除这台设备上已下载的音乐？联网后可以重新下载。')) return; await clearStored(); setBump(b => b + 1); toast('已清除下载的音乐') }

  const all = stored !== null && stored >= files.length
  return (
    <>
      <div className="px-5 py-4">
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <div className="font-bold text-[15px]">下载音乐</div>
            <div className="text-[13px] text-(--text-2) mt-0.5">下载后没有网络也能上课。放过的音乐会自动留在这台设备上。</div>
          </div>
          <div className="shrink-0">
            {busy ? <Button variant="secondary" size="sm" onClick={() => abort.current?.abort()}>停止下载</Button>
              : all ? <Done>已下载</Done>
                : <Button variant="primary" size="sm" icon="download" disabled={!online} onClick={start}>{stored ? '继续下载' : '下载全部'}</Button>}
          </div>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <Bar value={busy ? busy.done / busy.total : stored === null ? 0 : stored / files.length} className="flex-1 !h-3" fill={all ? 'var(--color-green)' : undefined} />
          <span className="tnum text-[13px] font-bold text-(--text-2) shrink-0">{busy ? `${busy.done} / ${busy.total}` : `${stored ?? '…'} / ${files.length}`} 段</span>
        </div>
        {!online && !all && <div className="text-[13px] font-bold text-gold-ink mt-2">现在没有网络。联网后才能下载。</div>}
      </div>
      {!!stored && !busy && <Row label="清除已下载的音乐" hint="腾出这台设备的空间。"><Button variant="secondary" size="sm" onClick={clear} className="!text-red">清除音乐</Button></Row>}
    </>
  )
}

function Done({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-green-soft text-green-dark font-extrabold text-[13px]"><Icon name="check" size={16} strokeWidth={3} />{children}</span>
}

function Section({ icon, title, children }: { icon: IconName; title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <div className="flex items-center gap-2.5 mb-3 text-(--text)"><Icon name={icon} size={20} strokeWidth={2.25} className="text-(--text-2)" /><h2 className="text-[17px]">{title}</h2></div>
      <div className="card divide-y-2 divide-(--line)">{children}</div>
    </section>
  )
}
function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 px-5 py-4">
      <div className="min-w-0 flex-1"><div className="font-bold text-[15px]">{label}</div>{hint && <div className="text-[13px] text-(--text-2) mt-0.5">{hint}</div>}</div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}
