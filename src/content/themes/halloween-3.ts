import type { ThemeMap } from '../map-types'

// Level 2 · 三拍子的万圣节 (Halloween in 3/4). Source: "L2 三拍子的万圣节 APP清单" (Xing, Oct 2026).
// Three monsters, three rhythm patterns in 3/4. Each monster's song is its centre.
const A = (id: string) => `audio/halloween-3/${id}.m4a`
const I = (f: string) => `img/halloween-3/${f}`

export const HALLOWEEN_3: ThemeMap = {
  id: 'halloween-3', level: 'L2', title: '三拍子的万圣节', en: 'Halloween in 3/4', cover: I('cover.jpg'),
  goal: '三拍子里的三种节奏型：幽灵 · 骷髅 · 僵尸',
  story: '秋风凉凉，秋叶沙沙，冬天即将来临。万圣节夜晚，三个小怪物依次登场。',
  pages: [{
    id: 'main', title: '三拍子的万圣节', en: 'Halloween in 3/4',
    hubs: [
      {
        id: 'ghost', name: '幽灵', en: 'Ghost', art: I('ghost.png'), card: I('card-ghost.jpg'),
        center: { id: 'ghost-song', name: '幽灵歌声', sub: '歌声 + 音乐', file: A('ghost-song'), secs: 19.9, kind: 'once' },
        cues: [
          { id: 'ghost-spin', name: '幽灵旋转', file: A('ghost-spin'), secs: 15, kind: 'loop' },
          { id: 'ghost-float', name: '幽灵飘', file: A('ghost-float'), secs: 14.1, kind: 'loop' },
          { id: 'ghost-activity', name: '幽灵音乐活动', file: A('ghost-activity'), secs: 57.8, kind: 'once' },
        ],
      },
      {
        id: 'skeleton', name: '骷髅', en: 'Skeleton', art: I('skeleton.png'), card: I('card-skeleton.jpg'),
        center: { id: 'skeleton-song', name: '骷髅歌声', sub: '歌声 + 音乐', file: A('skeleton-song'), secs: 22.5, kind: 'once' },
        cues: [
          { id: 'skeleton-shake', name: '骷髅抖一抖', file: A('skeleton-shake'), secs: 16.1, kind: 'loop' },
          { id: 'skeleton-bones', name: '骷髅摇骨头', file: A('skeleton-bones'), secs: 18.8, kind: 'loop' },
          { id: 'skeleton-waltz', name: '骷髅圆舞曲', file: A('skeleton-waltz'), secs: 18, kind: 'loop' },
          { id: 'skeleton-activity', name: '骷髅音乐活动', file: A('skeleton-activity'), secs: 84.8, kind: 'once' },
        ],
      },
      {
        id: 'zombie', name: '僵尸', en: 'Zombie', art: I('zombie.png'), card: I('card-zombie.jpg'),
        center: { id: 'zombie-song', name: '僵尸歌声', sub: '歌声 + 音乐', file: A('zombie-song'), secs: 20.4, kind: 'once' },
        cues: [
          { id: 'zombie-low', name: '僵尸低音走', file: A('zombie-low'), secs: 18, kind: 'loop' },
          { id: 'zombie-high', name: '僵尸高音摇头晃脑', file: A('zombie-high'), secs: 18, kind: 'loop' },
        ],
      },
    ],
  }],
  tray: {
    song: [
      { id: 'song-vocal', name: '《三拍子的万圣节》', sub: '主题歌 · 人声 + 音乐', file: A('song-vocal'), secs: 39, kind: 'once' },
    ],
    backing: [
      { id: 'full-backing', name: '最终完整版伴奏', sub: '歌曲 + 音乐活动', file: A('full-backing'), secs: 365.1, kind: 'once' },
    ],
    full: [
      { id: 'full-vocal', name: '歌曲与音乐活动完整版', sub: '人声版', file: A('full-vocal'), secs: 369.8, kind: 'once' },
    ],
    assess: [
      { id: 'assessment', name: '怪物听辨', sub: '能否独立识别三种节奏型', file: A('assessment'), secs: 51, kind: 'once' },
    ],
  },
  lyrics: I('lyrics.jpg'),
  sheets: [{ title: '三拍子的节奏型', src: I('patterns.jpg') }],
}
