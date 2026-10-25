import { useEffect, useState } from 'react'
import { HashRouter, NavLink, Outlet, Route, Routes } from 'react-router-dom'
import { ToastProvider, Wordmark, cx } from '@/design'
import { Flat, type FlatName } from '@/design/Flat'
import { useAudioUnlock } from '@/audio/useEngine'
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
      </HashRouter>
    </ToastProvider>
  )
}

// v0.6: the curriculum path is home. 教案 (lesson plans) and the objective library stay in the app
// but out of the main nav until the pilot shows teachers want them; Settings can turn 教案 back on.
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
  const nav = NAV.filter(n => !n.plans || showPlans)
  return (
    <div className="min-h-full md:grid md:grid-cols-[256px_1fr]">
      <aside className="hidden md:flex flex-col gap-1.5 px-4 pt-6 pb-5 border-r-2 border-side-line bg-side sticky top-0 h-screen">
        <div className="px-4 pt-1 pb-6"><Wordmark /></div>
        {nav.map(n => (
          <NavLink key={n.to} to={n.to} end={n.end ?? n.to === '/library'}
            className={({ isActive }) => cx('flex items-center gap-4 h-14 px-3 rounded-[12px] border-2 transition-colors text-[15px] font-bold tracking-[0.06em]', isActive ? 'bg-white border-brand-soft2 text-brand shadow-[0_2px_0_var(--color-side-line)]' : 'border-transparent text-(--text-2) hover:bg-side-hover')}>
            <span className="w-9 h-9 grid place-items-center shrink-0"><Flat name={n.icon} size={36} /></span>{n.zh}
          </NavLink>
        ))}
      </aside>
      <main className="min-w-0 pb-28 md:pb-16">
        <div className="md:hidden flex items-center px-5 h-16 border-b-2 border-(--line) bg-white"><Wordmark size="sm" /></div>
        <div className="px-5 md:px-12 py-8 md:py-12 max-w-[1056px] mx-auto"><Outlet /></div>
      </main>
      <nav className="md:hidden fixed inset-x-0 bottom-0 bg-white border-t-2 border-(--line) grid h-[68px] z-40" style={{ gridTemplateColumns: `repeat(${nav.length}, minmax(0, 1fr))` }}>
        {nav.map(n => (
          <NavLink key={n.to} to={n.to} end={n.end ?? n.to === '/library'}
            className={({ isActive }) => cx('flex flex-col items-center justify-center gap-1 text-[11px] font-bold', isActive ? 'text-brand' : 'text-(--text-3)')}>
            <Flat name={n.icon} size={28} />{n.zh}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
