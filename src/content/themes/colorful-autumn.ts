import type { ThemeMap } from '../map-types'

// Level 3 · 五彩秋天 (Colorful Autumn). Source: "L3 五彩秋天 App清单" (Xing, Oct 2026).
// Three free-play pages plus the theme tray (完整活动 / 听辨), reachable from every page.
const A = (id: string) => `audio/colorful-autumn/${id}.m4a`
const I = (f: string) => `img/colorful-autumn/${f}`
const L2 = (id: string) => `audio/autumn-story/${id}.m4a`

export const COLORFUL_AUTUMN: ThemeMap = {
  id: 'colorful-autumn', level: 'L3', title: '五彩秋天', en: 'Colorful Autumn', cover: I('cover.jpg'),
  goal: '四种基本时值 → 乐句与 Anapest → 旋律方向',
  pages: [
    {
      id: 'movement', title: '孩子们的秋日律动', short: '秋日律动', en: "Children's Autumn Movement",
      target: '复习 4/4 中四种基本时值',
      hubs: [{
        id: 'children', name: '五彩秋天', en: 'Theme Song', art: I('sun-art.png'),
        center: { id: 'song-vocal', name: '《五彩秋天》', sub: '人声演唱版', file: A('song-vocal'), secs: 79.3, kind: 'once' },
        cues: [
          { id: 'stretch', name: '伸懒腰', sub: 'Whole note', file: A('stretch'), secs: 24, kind: 'loop', art: I('stretch.png'), card: I('card-stretch.jpg') },
          { id: 'pick-throw', name: '捡、抛树叶', sub: 'Half note', file: A('pick-throw'), secs: 21.7, kind: 'loop', art: I('pick-throw.png'), card: I('card-pick-throw.jpg') },
          { id: 'step', name: '踩树叶', sub: 'Quarter note', file: A('step'), secs: 20.5, kind: 'loop', art: I('step.png'), card: I('card-step.jpg') },
          { id: 'run', name: '小跑', sub: 'Eighth notes', file: A('run'), secs: 14.6, kind: 'loop', art: I('run.png'), card: I('card-run.jpg') },
        ],
      }],
      customSlots: 2,
    },
    {
      id: 'phrase', title: '秋叶的乐句和大自然的节奏', short: '乐句和节奏', en: 'Rhythm & Phrase of Autumn',
      target: '乐句 + Anapest 短短长',
      hubs: [{
        id: 'phrase', name: '秋叶的乐句', en: 'Musical Phrase', art: 'img/autumn-story/leaf.png',
        center: { id: 'phrase', name: '秋叶画乐句', sub: '带唱 · 引导孩子画乐句', file: A('phrase'), secs: 49.8, kind: 'once', card: I('phrase-sheet.jpg') },
        cues: [
          { id: 'sun', name: '太阳', sub: '一个全音符', file: A('sun'), secs: 22.5, kind: 'loop', art: I('sun-art.png'), card: I('card-sun.jpg') },
          { id: 'wind', name: '风', sub: '两个二分音符', file: A('wind'), secs: 18.8, kind: 'loop', card: I('card-wind.jpg') },
          { id: 'anapest', name: '叶子 · 转、飘、飘', sub: 'Anapest 短短长', file: A('anapest'), secs: 32.5, kind: 'loop', art: 'img/autumn-story/leaf.png' },
          { id: 'anapest-fast', name: '叶子 · 抖抖、飘', sub: 'Anapest 快版', file: A('anapest-fast'), secs: 26.2, kind: 'loop', art: 'img/autumn-story/leaf.png' },
        ],
      }],
      signals: [
        { id: 'leaf-spin', name: '叶子团团转', file: A('leaf-spin'), secs: 25.6, kind: 'loop' },
        { id: 'l2-leaf-fly-1', name: '叶子到处飞 1', file: L2('leaf-fly-1'), secs: 27, kind: 'loop', from: 'Level 2 · 秋天的故事' },
        { id: 'l2-leaf-fly-2', name: '叶子到处飞 2', file: L2('leaf-fly-2'), secs: 36, kind: 'loop', from: 'Level 2 · 秋天的故事' },
        { id: 'l2-leaf-shiver', name: '叶子颤抖', file: L2('leaf-shiver'), secs: 21.6, kind: 'loop', from: 'Level 2 · 秋天的故事' },
      ],
    },
    {
      id: 'where', title: '叶子去哪里了？', short: '叶子去哪里', en: 'Where Did the Leaves Go?',
      target: '旋律方向：往上还是往下？',
      hubs: [{
        id: 'where', name: '叶子去哪里了', en: 'Up or down?', art: I('leaves-down.png'),
        center: { id: 'where', name: '叶子往哪里飘', file: A('where'), secs: 30.3, kind: 'once', card: I('where-sheet.jpg') },
        cues: [
          { id: 'up-4', name: '四片叶子向上', file: A('up-4'), secs: 19.8, kind: 'loop', art: I('leaves-up-4.png'), count: 4 },
          { id: 'down-4', name: '四片叶子向下', file: A('down-4'), secs: 18.6, kind: 'loop', art: I('leaves-down-4.png'), count: 4 },
          { id: 'up-8', name: '八片叶子向上', file: A('up-8'), secs: 19.2, kind: 'loop', art: I('leaves-up-8.png'), count: 8 },
          { id: 'down-8', name: '八片叶子向下', file: A('down-8'), secs: 18.6, kind: 'loop', art: I('leaves-down-8.png'), count: 8 },
        ],
      }],
    },
  ],
  tray: {
    song: [
      { id: 'song-vocal', name: '《五彩秋天》', sub: '人声演唱版 · 金幸', file: A('song-vocal'), secs: 79.3, kind: 'once' },
      { id: 'song-backing', name: '《五彩秋天》', sub: '伴奏版', file: A('song-backing'), secs: 79.3, kind: 'once' },
    ],
    full: [
      { id: 'movement-full', name: '儿童律动部分整段', file: A('movement-full'), secs: 81.1, kind: 'once' },
      { id: 'movement-reorder', name: '儿童律动纯音乐', sub: '换顺序', file: A('movement-reorder'), secs: 82.8, kind: 'once' },
      { id: 'activity-full', name: '活动部分纯音乐', file: A('activity-full'), secs: 192.3, kind: 'once' },
      { id: 'nature-guided', name: '大自然新节奏', sub: 'p.21–22 · 带人声引导', file: A('nature-guided'), secs: 110, kind: 'once' },
      { id: 'nature-anapest', name: '大自然新节奏 · Anapest', sub: '音乐活动纯音乐', file: A('nature-anapest'), secs: 110, kind: 'once' },
    ],
    assess: [
      { id: 'nature-challenge', name: 'Anapest 进阶听辨', sub: 'Advanced Challenge', file: A('nature-challenge'), secs: 117.5, kind: 'once' },
      { id: 'where-assessment', name: '叶子往哪里飘听辨', sub: '旋律方向', file: A('where-assessment'), secs: 85, kind: 'once' },
    ],
  },
  lyrics: I('lyrics.jpg'),
  sheets: [{ title: '秋天的节奏', src: I('rhythm.jpg') }, { title: '叶子去哪里了', src: I('where-sheet.jpg') }],
}
