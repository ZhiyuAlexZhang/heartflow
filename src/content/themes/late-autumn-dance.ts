import type { Cue, ThemeMap } from '../map-types'

// Level 3 · 秋末的舞曲 (Late Autumn Dance in Three). Sources: the "L3 秋末的舞曲" audio and pictures
// (Nov 2026). No 清单 doc yet: the four centres follow Xing's listening map and the rondo-form sheet
// (wind A, dog B, bird C, raindrops D). The folder sits under Level 2 but is named L3, so it is on the
// Level 3 path.
const A = (id: string) => `audio/late-autumn-dance/${id}.m4a`
const I = (f: string) => `img/late-autumn-dance/${f}`

// The waltz belongs to both the dog and the bird.
const WALTZ: Cue = { id: 'waltz', name: '小狗小鸟圆舞曲', file: A('waltz'), secs: 39.7, kind: 'loop' }

export const LATE_AUTUMN_DANCE: ThemeMap = {
  id: 'late-autumn-dance', level: 'L3', title: '秋末的舞曲', en: 'Late Autumn Dance in Three', cover: I('cover.jpg'),
  goal: '三拍子里的四种节奏 · 回旋曲式',
  pages: [{
    id: 'main', title: '秋末的舞曲', en: 'Late Autumn Dance in Three',
    hubs: [
      {
        id: 'wind', name: '秋风', en: 'Wind', art: I('wind.png'), card: I('card-wind.jpg'),
        center: { id: 'wind', name: '秋风', sub: '基本音乐 · 附点二分音符', file: A('wind'), secs: 19.2, kind: 'loop', key: true, card: I('card-rhythm-wind.jpg') },
        cues: [],
      },
      {
        id: 'dog', name: '小狗', en: 'Dog', art: I('dog.png'),
        center: { id: 'dog', name: '小狗走', sub: '基本音乐 · 四分音符', file: A('dog'), secs: 31.9, kind: 'loop', key: true },
        cues: [
          { id: 'dog-sniff', name: '小狗闻一闻', file: A('dog-sniff'), secs: 7.6, kind: 'shot' },
          { id: 'dog-look', name: '看一看小狗', file: A('dog-look'), secs: 9.4, kind: 'shot' },
          WALTZ,
        ],
      },
      {
        id: 'bird', name: '小鸟', en: 'Bird', art: I('bird.png'), card: I('card-bird.jpg'),
        center: { id: 'bird', name: '小鸟', sub: '基本音乐 · 八分音符', file: A('bird'), secs: 27.2, kind: 'loop', key: true, card: I('card-rhythm-bird.jpg') },
        cues: [
          { id: 'bird-flap', name: '小鸟拍翅膀', sub: '音效', file: A('bird-flap'), secs: 3.9, kind: 'shot' },
          WALTZ,
        ],
      },
      {
        id: 'rain', name: '雨点', en: 'Raindrops', art: I('rain.png'), card: I('card-rain.jpg'),
        center: { id: 'rain', name: '雨点', sub: '基本音乐', file: A('rain'), secs: 14.1, kind: 'loop', key: true },
        cues: [
          { id: 'rain-ground', name: '雨点落在地上', file: A('rain-ground'), secs: 10.6, kind: 'shot' },
          { id: 'rain-hand', name: '雨点落在手上', file: A('rain-hand'), secs: 10.2, kind: 'shot' },
        ],
      },
    ],
  }],
  tray: {
    song: [
      { id: 'song', name: '《秋末的舞曲》', sub: '歌曲完整版', file: A('song'), secs: 139.4, kind: 'once' },
    ],
    full: [
      { id: 'full-guided', name: '完整版活动', sub: '带人声引导', file: A('full-guided'), secs: 300.3, kind: 'once' },
    ],
  },
  sheets: [
    { title: '听音乐，指一指', src: I('listening-map.jpg') },
    { title: '曲式结构', src: I('form.jpg') },
    { title: '秋风和秋叶的节奏型', src: I('leaf-patterns.jpg') },
  ],
}
