import { useEffect, useState } from 'react'
import { HashRouter, NavLink, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { Button, Icon, ToastProvider, Wordmark, cx } from '@/design'
import { FlatColor, type FlatName } from '@/design/FlatColor'
import { useAudioUnlock } from '@/audio/useEngine'
import { APP_VERSION, useOnline } from '@/lib/offline'
import Home from '@/pages/Home'
import Path from '@/pages/Path'
import MapStage from '@/pages/MapStage'
import Library from '@/pages/Library'
import ActivityDetail from '@/pages/ActivityDetail'
import Movement from '@/pages/Movement'
import PlanEditor from '@/pages/PlanEditor'
import Stage from '@/pages/Stage'
import DesignSystem from '@/pages/DesignSystem'
import Settings, { loadPrefs } from '@/pages/Settings'

// Hash routing so the built app runs from any static folder (and from an iPad home-screen icon)
// without server rewrites.
export default function App() {
  useAudioUnlock()
  return (
    <ToastProvider>
      <HashRouter>
        <Routes>
          <Route element={<Shell />}>
            <Route index element={<Path />} />
            <Route path="plans" element={<Home />} />
            <Route path="plans/:id" element={<PlanEditor />} />
            <Route path="library" element={<Library />} />
            <Route path="library/movement" element={<Movement />} />
            <Route path="library/:id" element={<ActivityDetail />} />
            <Route path="settings" element={<Settings />} />
            <Route path="design" element={<DesignSystem />} />
          </Route>
          <Route path="class/:id" element={<Stage />} />
          <Route path="t/:themeId" element={<MapStage />} />
        </Routes>
        <UpdatePrompt />
      </HashRouter>
    </ToastProvider>
  )
}

// The curriculum is home. 教案 (lesson plans) and the objective library stay in the app but out of
// the main nav until the pilot shows teachers want them; Settings can turn 教案 back on.
// The main nav is the one place with full-color illustrated icons (Alex, Dec 2026: the sidebar should
// not be a single tone). Everything inside a page still uses the one-color line set.
const NAV: Array<{ to: string; zh: string; icon: FlatName; end?: boolean; plans?: boolean }> = [
  { to: '/', zh: '课程', icon: 'flag', end: true },
  { to: '/plans', zh: '我的教案', icon: 'book', plans: true },
  { to: '/library/movement', zh: '律动音乐', icon: 'music' },
  { to: '/settings', zh: '设置', icon: 'settings' },
]

function useShowPlans() {
  const [on, setOn] = useState(() => loadPrefs().showPlans)
  useEffect(() => { const h = () => setOn(loadPrefs().showPlans); window.addEventListener('hf-prefs', h); return () => window.removeEventListener('hf-prefs', h) }, [])
  return on
}

function Shell() {
  const showPlans = useShowPlans()
  const online = useOnline()
  const nav = NAV.filter(n => !n.plans || showPlans)
  // 课程 lays out its own columns (main + a rail that runs the full height), so it gets the full width.
  const wide = useLocation().pathname === '/'
  return (
    <div className="min-h-full md:grid md:grid-cols-[256px_1fr]">
      <aside className="hidden md:flex flex-col px-4 pt-6 pb-4 border-r-2 border-side-line bg-side sticky top-0 h-dvh">
        <div className="px-2 pt-1 pb-6"><Wordmark /></div>
        <nav className="flex flex-col gap-1.5" aria-label="主导航">
          {nav.map(n => (
            <NavLink key={n.to} to={n.to} end={n.end ?? n.to === '/library'}
              className={({ isActive }) => cx('flex items-center gap-4 h-14 px-3 rounded-[12px] border-2 transition-colors text-[15px] font-extrabold',
                isActive ? 'bg-white border-blue-200 text-brand shadow-[0_2px_0_var(--color-side-line)]' : 'border-transparent text-(--text-2) hover:bg-side-hover hover:text-(--text)')}>
              <span className="w-9 h-9 grid place-items-center shrink-0"><FlatColor name={n.icon} size={36} /></span>{n.zh}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto px-2 flex items-center justify-between text-[12px] font-bold text-(--text-2)">
          <span className="inline-flex items-center gap-1.5">
            <span className={cx('w-2 h-2 rounded-full', online ? 'bg-green' : 'bg-gold-dark')} />{online ? '已联网' : '离线使用中'}
          </span>
          <span className="tnum">v{APP_VERSION}</span>
        </div>
      </aside>
      <main className={cx('min-w-0 pb-28', wide ? 'md:pb-0' : 'md:pb-16')}>
        <div className="md:hidden flex items-center justify-between px-5 h-16 border-b-2 border-(--line) bg-white">
          <Wordmark size="sm" />
          {!online && <span className="text-[12px] font-bold text-(--text-2) inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-gold-dark" />离线使用中</span>}
        </div>
        <div className={cx('px-5 md:px-8 py-7 md:py-9', !wide && 'max-w-[1104px] mx-auto')}><Outlet /></div>
      </main>
      <nav className="md:hidden fixed inset-x-0 bottom-0 bg-white border-t-2 border-(--line) grid z-40" aria-label="主导航"
        style={{ gridTemplateColumns: `repeat(${nav.length}, minmax(0, 1fr))`, paddingBottom: 'env(safe-area-inset-bottom)' }}>
        {nav.map(n => (
          <NavLink key={n.to} to={n.to} end={n.end ?? n.to === '/library'}
            className={({ isActive }) => cx('h-16 flex flex-col items-center justify-center gap-1 text-[11px] font-extrabold border-t-[3px] -mt-[2px]', isActive ? 'text-brand-ink border-brand' : 'text-(--text-2) border-transparent')}>
            <FlatColor name={n.icon} size={28} />{n.zh}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

/** A deploy never swaps the app under a running class: the new version is offered, and applied on tap. */
function UpdatePrompt() {
  const { needRefresh: [needRefresh, setNeedRefresh], updateServiceWorker } = useRegisterSW()
  if (!needRefresh) return null
  return (
    <div role="status" className="fixed z-[80] left-1/2 -translate-x-1/2 bottom-24 md:bottom-6 w-[min(440px,calc(100vw-32px))] bg-white border-2 border-blue-200 rounded-[16px] shadow-[0_4px_0_var(--color-blue-200)] p-3 pl-4 flex items-center gap-3">
      <span className="w-10 h-10 rounded-[10px] bg-blue-50 text-brand-ink grid place-items-center shrink-0"><Icon name="refresh" size={20} strokeWidth={2.5} /></span>
      <div className="min-w-0 flex-1">
        <div className="font-extrabold text-[15px]">有新版本</div>
        <div className="text-[13px] text-(--text-2)">更新只需要几秒，音乐不用重新下载。</div>
      </div>
      <Button variant="ghost" size="sm" onClick={() => setNeedRefresh(false)}>稍后</Button>
      <Button variant="primary" size="sm" onClick={() => updateServiceWorker(true)}>更新</Button>
    </div>
  )
}
