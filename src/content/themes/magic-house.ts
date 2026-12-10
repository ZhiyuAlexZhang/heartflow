import type { ThemeMap } from '../map-types'

// Level 3 · 万圣节魔法屋 (Halloween Magic House). Source: Xing's "万圣节魔法屋App.png" mockup (Oct 2026);
// there is no 清单 doc for this theme yet. The songs, 南瓜走路, the finale and the full activity arrived
// in Dec 2026 (补充内容 folder and "最终最终1111").
const A = (id: string) => `audio/magic-house/${id}.m4a`
const I = (f: string) => `img/magic-house/${f}`

export const MAGIC_HOUSE: ThemeMap = {
  id: 'magic-house', level: 'L3', title: '万圣节魔法屋', en: 'Halloween Magic House', cover: I('cover.jpg'),
  goal: '二拍子的节奏密码：巫婆 · 南瓜 · 蝙蝠 · 骷髅',
  story: '万圣节的夜晚，我们来到一座神秘的魔法屋。每敲开一扇门，就会遇见一个神秘的角色，他们会说出节奏密码，邀请我们进入魔法屋。最后大家一起庆祝万圣节！',
  pages: [{
    id: 'main', title: '万圣节魔法屋', en: 'Halloween Magic House',
    hubs: [
      {
        id: 'witch', name: '巫婆', en: 'Witch', art: I('witch.png'), card: I('card-witch.jpg'),
        center: { id: 'witch-song', name: '巫婆歌声', sub: '歌声 + 音乐', file: A('witch-song'), secs: 30.8, kind: 'once' },
        cues: [
          { id: 'witch-fly', name: '巫婆飞', file: A('witch-fly'), secs: 17.8, kind: 'loop', key: true },
          { id: 'witch-stir', name: '巫婆搅魔法锅', file: A('witch-stir'), secs: 16.9, kind: 'loop' },
          { id: 'witch-spell', name: '巫婆施魔法', file: A('witch-spell'), secs: 20, kind: 'loop' },
          { id: 'witch-answer', name: '巫婆人声回答', sub: '节奏密码', file: A('witch-answer'), secs: 7.5, kind: 'shot' },
        ],
      },
      {
        id: 'pumpkin', name: '南瓜', en: 'Pumpkin', art: I('pumpkin.png'), card: I('card-pumpkin.jpg'),
        center: { id: 'pumpkin-song', name: '南瓜歌声', sub: '歌声 + 音乐', file: A('pumpkin-song'), secs: 28.3, kind: 'once' },
        cues: [
          { id: 'pumpkin-walk', name: '南瓜走路', file: A('pumpkin-walk'), secs: 32.3, kind: 'loop', key: true },
          { id: 'pumpkin-sway', name: '南瓜摇', sub: '摇晃身体', file: A('pumpkin-sway'), secs: 17.7, kind: 'loop' },
          { id: 'pumpkin-glow', name: '南瓜发光', sub: '变成南瓜灯', file: A('pumpkin-glow'), secs: 13.3, kind: 'loop' },
          { id: 'pumpkin-grow', name: '南瓜变大变小', sub: '渐强渐弱', file: A('pumpkin-grow'), secs: 24.8, kind: 'loop' },
          { id: 'pumpkin-answer', name: '南瓜人声回答', sub: '节奏密码', file: A('pumpkin-answer'), secs: 5.6, kind: 'shot' },
        ],
      },
      {
        id: 'bat', name: '蝙蝠', en: 'Bat', art: I('bat.png'), card: I('card-bat.jpg'),
        center: { id: 'bat-song', name: '蝙蝠歌声', sub: '歌声 + 音乐', file: A('bat-song'), secs: 30.3, kind: 'once' },
        cues: [
          { id: 'bat-flap', name: '蝙蝠扑腾扑腾飞', file: A('bat-flap'), secs: 20.6, kind: 'loop', key: true },
          { id: 'bat-lower', name: '蝙蝠越飞越低', file: A('bat-lower'), secs: 6.4, kind: 'shot' },
          { id: 'bat-higher', name: '蝙蝠越飞越高', file: A('bat-higher'), secs: 6.7, kind: 'shot' },
          { id: 'bat-hang', name: '蝙蝠倒挂', sub: '在屋顶睡觉', file: A('bat-hang'), secs: 5.5, kind: 'shot' },
          { id: 'bat-answer', name: '蝙蝠人声回答', sub: '节奏密码', file: A('bat-answer'), secs: 6.2, kind: 'shot' },
        ],
      },
      {
        id: 'skeleton', name: '骷髅', en: 'Skeleton', art: I('skeleton.png'), card: I('card-skeleton.jpg'),
        center: { id: 'skeleton-song', name: '骷髅歌声', sub: '歌声 + 音乐', file: A('skeleton-song'), secs: 29.4, kind: 'once' },
        cues: [
          { id: 'skeleton-clack', name: '咯噔咯噔', file: A('skeleton-clack'), secs: 22.7, kind: 'loop', key: true },
          { id: 'skeleton-answer', name: '骷髅人声回答', sub: '节奏密码', file: A('skeleton-answer'), secs: 6.2, kind: 'shot' },
        ],
      },
    ],
    signals: [
      { id: 'code', name: '说出节奏密码来！', sub: '共用小信号', file: A('code'), secs: 7.8, kind: 'shot' },
    ],
  }],
  tray: {
    backing: [
      { id: 'backing', name: '全部伴奏', sub: '老师自己带活动时用', file: A('backing'), secs: 665.6, kind: 'once' },
    ],
    full: [
      { id: 'full', name: '万圣节魔法屋完整音乐活动', sub: '约 11 分钟，带孩子体验整个故事', file: A('full'), secs: 664.5, kind: 'once' },
      { id: 'finale', name: '万圣节魔法屋尾声', sub: '人声 + 音乐 · 打开大门，一起庆祝', file: A('finale'), secs: 23.2, kind: 'once' },
    ],
    assess: [
      { id: 'assessment', name: '活动听辨（混合版）', sub: '四个角色混在一起，能否听出节奏密码', file: A('assessment'), secs: 158.9, kind: 'once' },
    ],
  },
  lyrics: I('lyrics.jpg'),
  sheets: [{ title: '两拍子的节奏型', src: I('patterns.jpg') }],
}
