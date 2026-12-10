import type { Cue, ThemeMap } from '../map-types'

// Level 2 · 感恩节农场 (Thanksgiving Farm). Sources: the audio and pictures in "L2 感恩节农场" and Xing's
// hand-drawn mind map for 第二部分 · 农民和火鸡 (the photo in the 音乐 folder, Nov 2026). There is no 清单
// doc yet, so page ① is read from the "Emma's Life on the Farm" listening sheet and the file names.
// Everything in her sketch that has no recording yet is listed without a `file` and shows as 待补.
const A = (id: string) => `audio/thanksgiving-farm/${id}.m4a`
const I = (f: string) => `img/thanksgiving-farm/${f}`

// The intro song and its backing are shared by 农民 and 火鸡 (the arrows in her sketch).
const INTRO_SONG: Cue = { id: 'intro-song', name: '农民火鸡引入歌曲', sub: '歌曲', kind: 'once' }
const INTRO_BACKING: Cue = { id: 'intro-backing', name: '引入歌曲伴奏', file: A('intro-backing'), secs: 30.6, kind: 'once' }

export const THANKSGIVING_FARM: ThemeMap = {
  id: 'thanksgiving-farm', level: 'L2', title: '感恩节农场', en: 'Thanksgiving Farm', cover: I('cover.jpg'),
  goal: '音符的时值：八分、四分、二分、附点二分、全音符',
  story: '秋风吹落了树叶。农夫伯伯在为感恩节做准备，火鸡想方设法逃出大农场。',
  pages: [
    {
      id: 'emma', title: '农场的一天', en: "Emma's Life on the Farm",
      target: '听一听，指出你听到的图片',
      hubs: [
        {
          id: 'emma', name: '农场主女儿', en: 'Emma', art: I('emma.png'), card: I('emma-life.jpg'),
          cues: [
            { id: 'emma-run', name: '小跑', sub: '八分音符', file: A('emma-run'), secs: 20.4, kind: 'loop' },
            { id: 'emma-walk', name: '走', sub: '四分音符', kind: 'loop' },
          ],
        },
        {
          id: 'wind', name: '秋风', en: 'Autumn Wind', art: 'img/late-autumn-dance/wind.png', card: I('emma-life.jpg'),
          cues: [
            { id: 'wind-2', name: '秋风 · 二拍', sub: '二分音符', kind: 'loop' },
            { id: 'wind-3', name: '秋风 · 三拍', sub: '吹风呀 · 附点二分音符', file: A('wind-3'), secs: 15.7, kind: 'loop' },
            { id: 'wind-4', name: '秋风 · 四拍', sub: '全音符', kind: 'loop' },
          ],
        },
        {
          id: 'melody', name: '旋律音型', en: 'Melodic Patterns', glyph: '1 2 3',
          cues: [
            { id: 'melody-12321', name: '1 2 3 2 1', sub: 'do re mi re do', file: A('melody-12321'), secs: 11.5, kind: 'loop' },
            { id: 'melody-54321', name: '5 4 3 2 1', sub: 'sol fa mi re do', file: A('melody-54321'), secs: 12.3, kind: 'loop' },
            { id: 'melody-56565', name: '5 6 5 6 5', sub: 'sol la sol la sol', file: A('melody-56565'), secs: 13.2, kind: 'loop' },
          ],
        },
      ],
    },
    {
      id: 'farm', title: '农民和火鸡', en: 'Farmer and Turkey',
      target: '第二部分',
      hubs: [
        {
          id: 'farmer', name: '农民', en: 'Farmer', art: I('farmer.jpg'), fill: true,
          center: INTRO_SONG,
          cues: [
            INTRO_BACKING,
            { id: 'farmer-2', name: '嗨哟', sub: '二分音符', kind: 'loop' },
            { id: 'farmer-3', name: '嗨哟哟', sub: '附点二分音符 · 农活三拍', file: A('farmer-work-3'), secs: 13.4, kind: 'loop' },
            { id: 'farmer-4', name: '嗨哟哟哟', sub: '全音符', kind: 'loop' },
          ],
        },
        {
          id: 'turkey', name: '火鸡', en: 'Turkey', art: I('turkey.jpg'), fill: true,
          center: INTRO_SONG,
          cues: [
            INTRO_BACKING,
            { id: 'turkey-dodge', name: '躲开玉米杆', sub: '二分音符', kind: 'loop' },
            { id: 'turkey-step', name: '跨过南瓜地', sub: '附点二分音符', kind: 'loop' },
            { id: 'turkey-jump', name: '跳过围栏', sub: '全音符', kind: 'loop' },
            { id: 'turkey-walk', name: '火鸡走', file: A('turkey-walk'), secs: 20.1, kind: 'loop' },
            { id: 'turkey-run', name: '火鸡小跑', file: A('turkey-run'), secs: 18.6, kind: 'loop' },
            { id: 'turkey-gobble', name: 'Gobble', sub: '火鸡叫', kind: 'shot' },
          ],
        },
      ],
    },
  ],
  tray: {
    backing: [
      { id: 'leaf-song-backing', name: '秋叶歌曲', sub: '伴奏', file: A('leaf-song-backing'), secs: 74.8, kind: 'once' },
      INTRO_BACKING,
    ],
    full: [
      { id: 'part2-full', name: '第二部分完整活动', sub: '农民歌曲活动 + 火鸡活动', file: A('part2-full'), secs: 233.1, kind: 'once' },
    ],
  },
  lyrics: I('lyrics.jpg'),
  sheets: [
    { title: '农场的一天', src: I('emma-life.jpg') },
    { title: '音符的时值', src: I('note-values.jpg') },
  ],
}
