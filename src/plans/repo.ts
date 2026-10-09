import { useCallback, useEffect, useState } from 'react'
import { TEMPLATES } from './templates'
import { uid, type Plan, type PlanRepo } from './types'

// localStorage-backed plan repository. The interface is async so a Supabase-backed version can
// replace it without touching pages. Templates are merged in read-only.
const KEY = 'hf.plans.v1'

function readAll(): Plan[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') as Plan[] } catch { return [] }
}
function writeAll(plans: Plan[]) {
  try { localStorage.setItem(KEY, JSON.stringify(plans)) } catch { /* private mode: keep in memory only */ }
}

const listeners = new Set<() => void>()
const notify = () => listeners.forEach(l => l())

export const planRepo: PlanRepo = {
  async list() { return [...readAll(), ...TEMPLATES] },
  async get(id) { return readAll().find(p => p.id === id) ?? TEMPLATES.find(t => t.id === id) },
  async save(plan) {
    if (plan.isTemplate) return
    const all = readAll()
    const i = all.findIndex(p => p.id === plan.id)
    const next = { ...plan, updatedAt: new Date().toISOString() }
    if (i >= 0) all[i] = next; else all.unshift(next)
    writeAll(all); notify()
  },
  async remove(id) { writeAll(readAll().filter(p => p.id !== id)); notify() },
}

/** Copy a template (or any plan) into a new editable plan with fresh ids. */
export function duplicatePlan(src: Plan, title?: string): Plan {
  const now = new Date().toISOString()
  return {
    ...src,
    id: uid(),
    title: title ?? src.title,
    isTemplate: false,
    templateId: src.isTemplate ? src.id : src.templateId,
    createdAt: now,
    updatedAt: now,
    sections: src.sections.map(s => ({ ...s, id: uid(), blocks: s.blocks.map(b => ({ ...b, id: uid() })) })),
  }
}

export function blankPlan(title = '新的一课'): Plan {
  const now = new Date().toISOString()
  return {
    id: uid(), title, createdAt: now, updatedAt: now,
    sections: [
      { id: uid(), title: '热身', minutes: 8, blocks: [] },
      { id: uid(), title: '主题', minutes: 25, blocks: [] },
      { id: uid(), title: '结束', minutes: 7, blocks: [] },
    ],
  }
}

export function usePlans() {
  const [plans, setPlans] = useState<Plan[]>([])
  const refresh = useCallback(() => { planRepo.list().then(setPlans) }, [])
  useEffect(() => { refresh(); listeners.add(refresh); return () => { listeners.delete(refresh) } }, [refresh])
  return plans
}

export function usePlan(id: string | undefined) {
  const [plan, setPlan] = useState<Plan | undefined>()
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    let live = true
    setLoading(true)
    if (!id) { setPlan(undefined); setLoading(false); return }
    planRepo.get(id).then(p => { if (live) { setPlan(p); setLoading(false) } })
    return () => { live = false }
  }, [id])
  const save = useCallback(async (next: Plan) => { setPlan(next); await planRepo.save(next) }, [])
  return { plan, loading, save }
}
