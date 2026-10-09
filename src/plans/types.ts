// Plans (教案) are the teacher's layer. A plan is an ordered list of sections, each with a time
// budget and blocks. Blocks reference content by id or carry the teacher's own material.

export type Block =
  | { id: string; kind: 'activity'; activityId: string; segmentIds: string[]; narration: boolean; signals: boolean }
  | { id: string; kind: 'movement'; trackIds: string[] }
  | { id: string; kind: 'theme-song'; themeId: string }
  | { id: string; kind: 'note'; text: string }
  | { id: string; kind: 'link'; url: string; title: string }
  | { id: string; kind: 'custom'; title: string; text: string; materials: string[] }
  | { id: string; kind: 'prompt'; mode: 'verbal' | 'visual' | 'physical'; text: string }

export interface Section {
  id: string
  title: string
  minutes: number
  blocks: Block[]
}

export interface Plan {
  id: string
  title: string
  subtitle?: string
  themeId?: string
  templateId?: string      // which HeartFlow template this was copied from
  isTemplate?: boolean      // HeartFlow-provided; read-only in the UI
  createdAt: string
  updatedAt: string
  sections: Section[]
}

export interface PlanRepo {
  list(): Promise<Plan[]>
  get(id: string): Promise<Plan | undefined>
  save(plan: Plan): Promise<void>
  remove(id: string): Promise<void>
}

export const uid = () => Math.random().toString(36).slice(2, 10)
export const planMinutes = (p: Plan) => p.sections.reduce((n, s) => n + s.minutes, 0)
