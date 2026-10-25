// Mind-map content model (v0.6). Xing's 清单 docs describe every theme page as a Musical Mind Map:
// a few characters, each a centre with its music around it, played freely in any order. This file is
// the shape of that content. HeartFlow owns it; teachers read it and never edit it.
//
//   ThemeMap (one theme at one level, e.g. Level 2 · 秋天的故事)
//     pages[]            most themes have one page; 五彩秋天 has three
//       hubs[]           the characters on the page (秋叶 / 松鼠 / 大熊)
//         center?        the character's own song or core music (歌声 + 音乐, 核心音乐)
//         cues[]         the music around it (movements, phrases, signals that belong to it)
//       signals[]        small signals shared by the page (说出节奏密码来, 月震, 流星)
//     tray               music that belongs to the whole theme: 主题歌 / 伴奏 / 完整活动 / 听辨

export type Level = 'L2' | 'L3'
export type UnitColor = 'u1' | 'u2' | 'u4' | 'u5' | 'u6'

/**
 * How a cue plays.
 *  loop  movement music: loops seamlessly until the teacher switches (decoded up front for instant switching)
 *  once  songs and long tracks: play through once, with a progress bar (streamed)
 *  shot  a short signal on top of the music: ducks or pauses the bed, then brings it back
 */
export type CueKind = 'loop' | 'once' | 'shot'

export interface Cue {
  id: string
  name: string
  /** second line: what it teaches or how it differs, e.g. "sol–la", "节奏密码" */
  sub?: string
  /** audio file relative to the app root; absent means Xing hasn't made it yet (shown as 待补) */
  file?: string
  secs?: number
  kind: CueKind
  /** 重点 / 核心音乐 */
  key?: boolean
  /** small character art shown on the pill */
  art?: string
  /** draw the art upside down (placeholder for "up" visuals until the real images exist) */
  flip?: boolean
  /** count badge on the art, e.g. 4 or 8 leaves */
  count?: number
  /** Xing's duration card or teaching visual, shown full screen on request */
  card?: string
  /** reused from another theme, e.g. "Level 2 · 秋天的故事" */
  from?: string
}

export interface Hub {
  id: string
  name: string
  en?: string
  color: UnitColor
  /** character cut-out; `glyph` is used when there is no art (吴刚: 2 3 4) */
  art?: string
  glyph?: string
  /** the character's rhythm card (节奏型 / 节奏密码), shown under the character */
  card?: string
  center?: Cue
  cues: Cue[]
  /** library activity whose story and narration open from this character (中秋节) */
  storyId?: string
}

export interface MapPage {
  id: string
  title: string
  en?: string
  /** Musical Target, one line */
  target?: string
  hubs: Hub[]
  signals?: Cue[]
  /** empty places for the teacher's own music later (Custom Music / Side Signals) */
  customSlots?: number
}

export interface Tray {
  song?: Cue[]
  backing?: Cue[]
  full?: Cue[]
  assess?: Cue[]
}

export interface ThemeMap {
  id: string
  level: Level
  title: string
  en: string
  /** band color on the path */
  color: UnitColor
  /** what the theme teaches, one line */
  goal: string
  /** story background for the teacher (故事背景) */
  story?: string
  pages: MapPage[]
  tray: Tray
  lyrics?: string
  patterns?: string
}

export const LEVELS: Array<{ id: Level; name: string; sub: string }> = [
  { id: 'L2', name: 'Level 2', sub: 'Dalcroze II' },
  { id: 'L3', name: 'Level 3', sub: 'RS I' },
]

export const TRAY_LABEL: Record<keyof Tray, string> = { song: '主题歌', backing: '伴奏', full: '完整活动', assess: '听辨' }
