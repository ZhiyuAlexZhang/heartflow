import { content, type Objective } from '@/content'
import type { Plan } from './types'

// "Build My Class": what the PRD calls Today's Lesson / Materials Needed / Today's Goals,
// derived from the plan rather than typed twice.
export interface PlanSummary {
  objectives: Objective[]
  materials: string[]
  activityCount: number
  trackCount: number
  linkCount: number
  narrationOn: boolean
}

export function summarize(plan: Plan): PlanSummary {
  const codes = new Set<string>()
  const materials = new Set<string>()
  let activityCount = 0, trackCount = 0, linkCount = 0, narrationOn = false
  for (const s of plan.sections) for (const b of s.blocks) {
    if (b.kind === 'activity') {
      const a = content.activity(b.activityId); if (!a) continue
      activityCount++
      a.objectives.forEach(c => codes.add(c))
      a.materials.forEach(m => materials.add(m.zh))
      if (b.narration) narrationOn = true
    } else if (b.kind === 'movement') {
      trackCount += b.trackIds.length
      b.trackIds.forEach(id => content.track(id)?.objectives.forEach(c => codes.add(c)))
    } else if (b.kind === 'link') linkCount++
    else if (b.kind === 'custom') b.materials.forEach(m => materials.add(m))
    else if (b.kind === 'theme-song') codes.add('structure.form')
  }
  const objectives = [...codes].map(c => content.objective(c)).filter((o): o is Objective => !!o)
  return { objectives, materials: [...materials], activityCount, trackCount, linkCount, narrationOn }
}
