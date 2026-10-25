import type { Cue, Hub, Level, MapPage, ThemeMap, Tray } from './map-types'
import { MIDAUTUMN_L2, MIDAUTUMN_L3 } from './themes/midautumn'
import { AUTUMN_STORY } from './themes/autumn-story'
import { HALLOWEEN_3 } from './themes/halloween-3'
import { MAGIC_HOUSE } from './themes/magic-house'
import { COLORFUL_AUTUMN } from './themes/colorful-autumn'

// The curriculum, in teaching order per level. Order on the path = order in this list.
const THEMES: ThemeMap[] = [MIDAUTUMN_L2, AUTUMN_STORY, HALLOWEEN_3, MIDAUTUMN_L3, COLORFUL_AUTUMN, MAGIC_HOUSE]
const byId = new Map(THEMES.map(t => [t.id, t]))

export const maps = {
  all: () => THEMES,
  level: (l: Level) => THEMES.filter(t => t.level === l),
  get: (id: string) => byId.get(id),
}

export const hubCues = (h: Hub): Cue[] => (h.center ? [h.center, ...h.cues] : h.cues)
export const pageCues = (p: MapPage): Cue[] => [...p.hubs.flatMap(hubCues), ...(p.signals ?? [])]
export const trayCues = (t: Tray): Cue[] => [...(t.song ?? []), ...(t.backing ?? []), ...(t.full ?? []), ...(t.assess ?? [])]
export const themeCues = (t: ThemeMap): Cue[] => [...t.pages.flatMap(pageCues), ...trayCues(t.tray)]

/** Cues in the theme that Xing hasn't recorded yet. */
export const missingCues = (t: ThemeMap) => themeCues(t).filter(c => !c.file)

/** Files the engine should decode before class (loops and signals on a page). Long tracks stream. */
export const decodeFiles = (p: MapPage) => [...new Set(pageCues(p).filter(c => c.file && c.kind !== 'once').map(c => c.file!))]

/** Engine id for a cue; stable across pages so the same file never plays twice at once. */
export const cueId = (t: ThemeMap, c: Cue) => `map:${t.id}:${c.id}`

export type { Cue, Hub, Level, MapPage, ThemeMap, Tray }
export { LEVELS, TRAY_LABEL } from './map-types'
