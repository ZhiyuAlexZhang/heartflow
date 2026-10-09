import type { Plan } from './types'

// HeartFlow's default "recipe" for the Mid-Autumn theme. Teachers duplicate it and change anything.
// A template is just a plan with isTemplate=true; the UI never saves over it.
export const TEMPLATES: Plan[] = [
  {
    id: 'tpl-midautumn-l2',
    title: '中秋节 · 嫦娥与玉兔',
    subtitle: 'Level 2 · 45 分钟 · 三种时值',
    themeId: 'midautumn',
    isTemplate: true,
    createdAt: '2026-10-01T00:00:00Z',
    updatedAt: '2026-10-08T00:00:00Z',
    sections: [
      {
        id: 's1', title: '热身', minutes: 8,
        blocks: [
          { id: 'b1', kind: 'theme-song', themeId: 'midautumn' },
          { id: 'b2', kind: 'movement', trackIds: ['walk', 'run'] },
          { id: 'b3', kind: 'note', text: '先走再跑，不说名字。音乐停，孩子停。' },
        ],
      },
      {
        id: 's2', title: '主题一 · 嫦娥奔月', minutes: 15,
        blocks: [
          { id: 'b4', kind: 'activity', activityId: 'change', segmentIds: ['piao', 'zou', 'tiaowu'], narration: true, signals: false },
          { id: 'b5', kind: 'prompt', mode: 'verbal', text: '刚才嫦娥做了几件事？哪一件最慢？' },
        ],
      },
      {
        id: 's3', title: '主题二 · 玉兔捣药', minutes: 15,
        blocks: [
          { id: 'b6', kind: 'activity', activityId: 'yutu', segmentIds: ['kan', 'tiao', 'daoyao'], narration: true, signals: true },
          { id: 'b7', kind: 'prompt', mode: 'visual', text: '白板：画出 看 / 跳 / 捣药 的三条线（长、中、短短）。' },
        ],
      },
      {
        id: 's4', title: '结束', minutes: 7,
        blocks: [
          { id: 'b8', kind: 'movement', trackIds: ['sustained'] },
          { id: 'b9', kind: 'note', text: '长时值音乐慢慢躺下，月亮出来了。' },
        ],
      },
    ],
  },
  {
    id: 'tpl-midautumn-l3',
    title: '中秋节 · 吴刚伐桂',
    subtitle: 'Level 3 · 45 分钟 · 拍子',
    themeId: 'midautumn',
    isTemplate: true,
    createdAt: '2026-10-01T00:00:00Z',
    updatedAt: '2026-10-08T00:00:00Z',
    sections: [
      {
        id: 's1', title: '热身', minutes: 8,
        blocks: [
          { id: 'b1', kind: 'theme-song', themeId: 'midautumn' },
          { id: 'b2', kind: 'movement', trackIds: ['duple', 'triple', 'quad'] },
        ],
      },
      {
        id: 's2', title: '主题 · 吴刚伐桂', minutes: 20,
        blocks: [
          { id: 'b3', kind: 'activity', activityId: 'wugang', segmentIds: ['w4', 'w3', 'w2'], narration: true, signals: true },
          { id: 'b4', kind: 'prompt', mode: 'physical', text: '重拍跺脚：孩子能在不预告的情况下跟上换拍子吗？' },
        ],
      },
      {
        id: 's3', title: '复习 · 玉兔', minutes: 10,
        blocks: [
          { id: 'b5', kind: 'activity', activityId: 'yutu', segmentIds: ['kan', 'tiao', 'daoyao'], narration: false, signals: true },
        ],
      },
      {
        id: 's4', title: '结束', minutes: 7,
        blocks: [
          { id: 'b6', kind: 'custom', title: '老师自选：古典音乐放松', text: '例如德彪西《月光》。链接在上课前贴到下面。', materials: [] },
          { id: 'b7', kind: 'link', url: 'https://www.youtube.com/results?search_query=debussy+clair+de+lune', title: 'Debussy · Clair de lune' },
        ],
      },
    ],
  },
]
