import type { ThemeMap } from '../map-types'

// 中秋节 on the mind-map model. The audio and art are the ones the v0.5 app already had; the story
// and narration still come from the library activities (src/content/midautumn.ts) via `storyId`.
const SONG = { id: 'song', name: '《中秋节》', sub: '主题歌 · 金幸', file: 'audio/theme-zhongqiu.mp3', secs: 216.7, kind: 'once' as const }

export const MIDAUTUMN_L2: ThemeMap = {
  id: 'midautumn-l2', level: 'L2', title: '中秋节', en: 'Mid-Autumn Festival', cover: 'img/midautumn/cover.jpg',
  goal: '三种时值：长 · 一拍 · 短短',
  pages: [{
    id: 'main', title: '中秋节', en: 'Mid-Autumn Festival',
    hubs: [
      {
        id: 'change', name: '嫦娥', en: "Chang'e", art: 'img/change-piao.png', card: 'img/midautumn/change-durations.jpg', storyId: 'change',
        cues: [
          { id: 'change-piao', name: '嫦娥飘', sub: '长', file: 'audio/change-piao.mp3', secs: 47.8, kind: 'loop', art: 'img/change-piao.png' },
          { id: 'change-zou', name: '嫦娥走', sub: '一拍', file: 'audio/change-zou.mp3', secs: 54.3, kind: 'loop', art: 'img/change-zou.png' },
          { id: 'change-tiaowu', name: '嫦娥跳舞', sub: '短短', file: 'audio/change-tiaowu.mp3', secs: 34.1, kind: 'loop', art: 'img/change-tiaowu.png' },
        ],
      },
      {
        id: 'yutu', name: '玉兔', en: 'Jade Rabbit', art: 'img/yutu-tiao.png', card: 'img/midautumn/yutu-durations.jpg', storyId: 'yutu',
        cues: [
          { id: 'yutu-kan', name: '玉兔看', sub: '长', file: 'audio/yutu-kan.mp3', secs: 27.3, kind: 'loop', art: 'img/yutu-kan.png' },
          { id: 'yutu-tiao', name: '玉兔跳', sub: '一拍', file: 'audio/yutu-tiao.mp3', secs: 35.5, kind: 'loop', art: 'img/yutu-tiao.png' },
          { id: 'yutu-daoyao', name: '玉兔捣药', sub: '短短', file: 'audio/yutu-daoyao.mp3', secs: 26.6, kind: 'loop', art: 'img/yutu-daoyao.png' },
        ],
      },
    ],
    signals: [
      { id: 'yuezhen', name: '月震', sub: '轰隆隆', file: 'audio/signal-yuezhen.mp3', secs: 6.3, kind: 'shot' },
      { id: 'liuxing', name: '流星', sub: '咻！躲开', file: 'audio/signal-liuxing.mp3', secs: 6.1, kind: 'shot' },
    ],
  }],
  tray: {
    song: [SONG],
    full: [
      { id: 'change-narrated', name: '嫦娥奔月音乐活动', sub: '带旁白', file: 'audio/midautumn/change-narrated.m4a', secs: 137, kind: 'once' },
      { id: 'yutu-full', name: '玉兔捣药', sub: '完整版', file: 'audio/midautumn/yutu-full.m4a', secs: 92.7, kind: 'once' },
    ],
    // Xing's narration recordings for 嫦娥奔月 (旁白 folder, Oct 2026). Each carries its own music.
    narr: [
      { id: 'narr-piao', name: '嫦娥飘', sub: '旁白', file: 'audio/midautumn/narr-piao.m4a', secs: 32.2, kind: 'once' },
      { id: 'narr-piao-layer1', name: '嫦娥飘', sub: '旁白 · 第一层', file: 'audio/midautumn/narr-piao-layer1.m4a', secs: 29.7, kind: 'once' },
      { id: 'narr-zou', name: '嫦娥走', sub: '旁白', file: 'audio/midautumn/narr-zou.m4a', secs: 19.8, kind: 'once' },
      { id: 'narr-tiaowu', name: '嫦娥跳舞', sub: '旁白', file: 'audio/midautumn/narr-tiaowu.m4a', secs: 16.9, kind: 'once' },
      { id: 'narr-all', name: '飘、走、跳舞', sub: '旁白 · 三段连在一起', file: 'audio/midautumn/narr-all.m4a', secs: 38.2, kind: 'once' },
    ],
  },
  lyrics: 'img/midautumn/lyrics.jpg',
  sheets: [{ title: '嫦娥和玉兔的节奏', src: 'img/midautumn/rhythms.jpg' }],
}

export const MIDAUTUMN_L3: ThemeMap = {
  id: 'midautumn-l3', level: 'L3', title: '中秋节', en: 'Mid-Autumn Festival', cover: 'img/midautumn/cover.jpg',
  goal: '二、三、四拍子 · 新节奏型',
  pages: [{
    id: 'main', title: '中秋节', en: 'Mid-Autumn Festival',
    hubs: [
      {
        id: 'wugang', name: '吴刚', en: 'Wu Gang', glyph: '2 3 4', storyId: 'wugang',
        cues: [
          { id: 'wugang-2', name: '吴刚砍树', sub: '二拍子', file: 'audio/wugang-2.mp3', secs: 27.7, kind: 'loop' },
          { id: 'wugang-3', name: '吴刚砍树', sub: '三拍子', file: 'audio/wugang-3.mp3', secs: 23.2, kind: 'loop' },
          { id: 'wugang-4', name: '吴刚砍树', sub: '四拍子', file: 'audio/wugang-4.mp3', secs: 27.3, kind: 'loop' },
        ],
      },
      {
        id: 'change', name: '嫦娥新节奏', en: "Chang'e", art: 'img/change-zou.png',
        cues: [
          { id: 'change-guided', name: '嫦娥新节奏', sub: '带引导', file: 'audio/l3-change-guided.mp3', secs: 70.9, kind: 'loop' },
          { id: 'change-pure', name: '嫦娥新节奏', sub: '纯音乐', file: 'audio/l3-change-pure.mp3', secs: 54.6, kind: 'loop' },
        ],
      },
      {
        id: 'yutu', name: '玉兔新节奏', en: 'Jade Rabbit', art: 'img/yutu-kan.png',
        cues: [
          { id: 'yutu-guided', name: '玉兔新节奏', sub: '带引导', file: 'audio/l3-yutu-guided.mp3', secs: 68.2, kind: 'loop' },
          { id: 'yutu-pure', name: '玉兔新节奏', sub: '纯音乐', file: 'audio/l3-yutu-pure.mp3', secs: 51.9, kind: 'loop' },
        ],
      },
    ],
    signals: [
      { id: 'yunzheyue', name: '云遮月', file: 'audio/signal-yunzheyue.mp3', secs: 6.9, kind: 'shot' },
      { id: 'yueguang', name: '月光闪耀', file: 'audio/signal-yueguang.mp3', secs: 13.7, kind: 'shot' },
    ],
  }],
  tray: {
    song: [SONG],
    assess: [
      { id: 'assessment-l3', name: '月宫新节奏听辨', sub: '长短短', file: 'audio/midautumn/assessment-l3.m4a', secs: 74.3, kind: 'once' },
    ],
  },
  lyrics: 'img/midautumn/lyrics.jpg',
}
