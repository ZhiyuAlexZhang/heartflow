// Content model: the layer HeartFlow owns. Teachers read it; they never edit it.
// Everything a plan references is addressed by id, so content can move to a database later
// without touching plans.

export type Bilingual = { zh: string; en?: string }

/** Rhythm cell used in the pulse notation: 长 (half note), 一拍 (quarter), 短 (eighth). */
export type BarCell = 'l' | 'm' | 's'

export type Meter = '2/4' | '3/4' | '4/4'

/** Teaching objective taxonomy. The code is stable; labels are presentation. */
export type Domain = 'rhythm' | 'pitch' | 'timbre' | 'expression' | 'structure'
export interface Objective {
  code: string            // e.g. "rhythm.meter.triple"
  domain: Domain
  label: Bilingual
  short: Bilingual        // chip text, e.g. "三拍子"
  color?: 'rose' | 'violet' | 'jade' | 'moon' | 'lilac'
}

export interface Segment {
  id: string
  name: Bilingual
  file: string            // audio url, relative to the app root
  img?: string            // character art
  glyph?: string          // big numeral/text when there is no art
  bars: BarCell[]
  sub?: string
  objectives: string[]    // objective codes this segment carries
}

export interface Signal {
  id: string
  name: Bilingual
  sub?: string
  file: string
  art: 'moon' | 'meteor' | 'cloud' | 'sparkle'
}

/** Story entries drive the narration drawer. 'p' entries get narration ids in order. */
export type StoryEntry =
  | { t: 'h'; text: string }
  | { t: 'p'; text: string; narrationId: string }
  | { t: 'note'; text: string }
  | { t: 'cue'; segmentId: string; label: string }
  | { t: 'sig'; signalId: string; label: string }

export interface Variation {
  instrument: Bilingual   // scarf, drum, guiro, chopsticks ...
  note: Bilingual
}

export type ActivityKind = 'theme-core' | 'pitch' | 'teaching-prompt'

export interface Activity {
  id: string
  kind: ActivityKind
  themeId?: string
  level: 'L1' | 'L2' | 'L3'
  title: Bilingual
  tagline?: Bilingual
  objectives: string[]      // objective codes, ordered by importance
  segments: Segment[]
  signalSetId?: string
  story: StoryEntry[]
  teachingPoint: Bilingual  // what the teacher needs to remember (not what the children hear)
  materials: Bilingual[]    // props / instruments / visuals
  variations: Variation[]
  experimental?: boolean
  minutes: number           // suggested duration
}

export interface Theme {
  id: string
  title: Bilingual
  season?: string
  song: { name: string; by: string; file: string; lyrics: string[] }
  signalSets: Record<string, Signal[]>
  activityIds: string[]
}

/** Movement Music Library track. bpm is the pulse a teacher taps while watching the children. */
export interface Track {
  id: string
  slot: Bilingual
  name: Bilingual
  meter: Meter
  bars: BarCell[]
  bpm: number
  file: string
  objectives: string[]
  borrowed?: string         // placeholder note until purpose-made music arrives
}

export interface ContentRepo {
  themes(): Theme[]
  theme(id: string): Theme | undefined
  activities(): Activity[]
  activity(id: string): Activity | undefined
  tracks(): Track[]
  track(id: string): Track | undefined
  objectives(): Objective[]
  objective(code: string): Objective | undefined
  signal(themeId: string, setId: string, signalId: string): Signal | undefined
}
