import type { ThemeMap } from '../map-types'

// Level 2 · 秋天的故事 (Autumn Story). Source: "L2 秋天的故事 APP清单" (Xing, Oct 2026).
// Three centres: 秋叶 / 松鼠 / 大熊. Not lesson steps; the teacher triggers freely.
const A = (id: string) => `audio/autumn-story/${id}.m4a`
const I = (f: string) => `img/autumn-story/${f}`

export const AUTUMN_STORY: ThemeMap = {
  id: 'autumn-story', level: 'L2', title: '秋天的故事', en: 'Autumn Story', cover: I('cover.jpg'),
  goal: '短短长乐句 · 三个角色的律动与听辨',
  pages: [{
    id: 'main', title: '秋天的故事', en: 'Autumn Story',
    hubs: [
      {
        id: 'leaf', name: '秋叶', en: 'Leaf', art: I('leaf.png'),
        center: { id: 'leaf-fall', name: '树叶落下来', sub: '核心音乐', file: A('leaf-fall'), secs: 33.6, kind: 'loop', key: true },
        cues: [
          { id: 'leaf-fall-strings', name: '树叶落下来', sub: '弦乐版', file: A('leaf-fall-strings'), secs: 33.6, kind: 'loop' },
          { id: 'leaf-phrase', name: '秋叶的短短长乐句', sub: '乐句', file: A('leaf-phrase'), secs: 40.8, kind: 'loop', card: I('card-leaf-phrase.jpg') },
          { id: 'leaf-spin', name: '秋叶旋转', file: A('leaf-spin'), secs: 38.4, kind: 'loop' },
          { id: 'leaf-shiver', name: '树叶颤抖', file: A('leaf-shiver'), secs: 21.6, kind: 'loop' },
          { id: 'leaf-shiver-solla', name: '另一种颤抖', sub: 'sol–la–sol–la–sol', file: A('leaf-shiver-solla'), secs: 18, kind: 'loop' },
          { id: 'leaf-fly-1', name: '落叶飞舞 1', file: A('leaf-fly-1'), secs: 27, kind: 'loop' },
          { id: 'leaf-fly-2', name: '落叶飞舞 2', file: A('leaf-fly-2'), secs: 36, kind: 'loop' },
        ],
      },
      {
        id: 'squirrel', name: '松鼠', en: 'Squirrel', art: I('squirrel.png'),
        center: { id: 'squirrel-jump', name: '小松鼠跳', sub: '核心音乐', file: A('squirrel-jump'), secs: 31.2, kind: 'loop', key: true },
        cues: [
          { id: 'squirrel-tail', name: '小松鼠摇尾巴', file: A('squirrel-tail'), secs: 16.8, kind: 'loop' },
          { id: 'squirrel-phrase', name: '跳到这儿又跳到那儿', sub: '乐句', file: A('squirrel-phrase'), secs: 19.2, kind: 'loop', card: I('card-squirrel-phrase.jpg') },
          { id: 'squirrel-dig', name: '小松鼠扒土', file: A('squirrel-dig'), secs: 12.4, kind: 'shot' },
          { id: 'squirrel-cover', name: '小松鼠把土盖上', file: A('squirrel-cover'), secs: 11.4, kind: 'shot' },
        ],
      },
      {
        id: 'bear', name: '大熊', en: 'Bear', art: I('bear.png'),
        center: { id: 'bear-walk', name: '大熊走路', sub: '核心音乐', file: A('bear-walk'), secs: 19.2, kind: 'loop', key: true },
        cues: [
          { id: 'bear-phrase', name: '走到这儿又走到那儿', sub: '乐句', file: A('bear-phrase'), secs: 38.4, kind: 'loop', card: I('card-bear-phrase.jpg') },
          { id: 'bear-honey', name: '大熊舔蜂蜜', file: A('bear-honey'), secs: 12, kind: 'loop' },
          { id: 'bear-roar', name: '大熊吼叫', file: A('bear-roar'), secs: 19.2, kind: 'loop' },
        ],
      },
    ],
  }],
  tray: {
    song: [
      { id: 'song-vocal', name: '《秋天的故事》', sub: '人声演唱版', file: A('song-vocal'), secs: 108.5, kind: 'once' },
      { id: 'song-backing', name: '《秋天的故事》', sub: '伴奏版', file: A('song-backing'), secs: 101.7, kind: 'once' },
    ],
    full: [
      { id: 'full-guided', name: '活动部分完整版', sub: '带人声引导', file: A('full-guided'), secs: 309.6, kind: 'once' },
      { id: 'leaf-dance-full', name: '落叶颤抖跳舞', sub: '完整段落 · 纯音乐', file: A('leaf-dance-full'), secs: 106, kind: 'once' },
      { id: 'leaf-dance-guided', name: '落叶颤抖跳舞', sub: '完整段落 · 带语音', file: A('leaf-dance-guided'), secs: 108, kind: 'once' },
    ],
    assess: [
      { id: 'assessment', name: '三个活动听辨', sub: '孩子熟悉以后，检查能否靠耳朵分辨', file: A('assessment'), secs: 85.6, kind: 'once' },
    ],
  },
  lyrics: I('lyrics.jpg'),
  sheets: [{ title: '秋天的乐句', src: I('phrases.jpg') }],
}
