import type { Activity, ContentRepo, Theme } from './types'
import { MIDAUTUMN, MIDAUTUMN_ACTIVITIES } from './midautumn'
import { TRACKS } from './movement'
import { OBJECTIVES } from './objectives'

// Static content repository. Swap this for a Supabase-backed implementation later; the
// interface (ContentRepo) is what the rest of the app depends on.
const THEMES: Theme[] = [MIDAUTUMN]
const ACTIVITIES: Activity[] = [...MIDAUTUMN_ACTIVITIES]

const byId = <T extends { id: string }>(xs: T[]) => new Map(xs.map(x => [x.id, x]))
const themeMap = byId(THEMES)
const activityMap = byId(ACTIVITIES)
const trackMap = byId(TRACKS)
const objectiveMap = new Map(OBJECTIVES.map(o => [o.code, o]))

export const content: ContentRepo = {
  themes: () => THEMES,
  theme: id => themeMap.get(id),
  activities: () => ACTIVITIES,
  activity: id => activityMap.get(id),
  tracks: () => TRACKS,
  track: id => trackMap.get(id),
  objectives: () => OBJECTIVES,
  objective: code => objectiveMap.get(code),
  signal: (themeId, setId, signalId) => themeMap.get(themeId)?.signalSets[setId]?.find(s => s.id === signalId),
}

/** Every audio file the engine should decode up front (loops and one-shots). Media files stream. */
export function decodedFiles(activityIds?: string[]): string[] {
  const acts = activityIds ? activityIds.map(id => activityMap.get(id)).filter((a): a is Activity => !!a) : ACTIVITIES
  const files = new Set<string>()
  for (const a of acts) {
    a.segments.forEach(s => files.add(s.file))
    const theme = a.themeId ? themeMap.get(a.themeId) : undefined
    if (theme && a.signalSetId) theme.signalSets[a.signalSetId]?.forEach(s => files.add(s.file))
  }
  return [...files]
}

export const narrationFile = (narrationId: string) => `audio/narration/${narrationId}.mp3`

export * from './types'
export { DOMAIN_LABEL } from './objectives'
