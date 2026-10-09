import type { Activity, StoryEntry, Theme } from './types'

// Mid-Autumn Festival theme (中秋节): the first theme Xing produced. Story text and narration
// paragraph order come from her 旁白 documents; narration files live in audio/narration/<id>.mp3.

type Raw =
  | ['h', string]
  | ['p', string]
  | ['note', string]
  | ['cue', string, string]
  | ['sig', string, string]

function story(activityId: string, raw: Raw[]): StoryEntry[] {
  let n = 0
  return raw.map((e): StoryEntry => {
    switch (e[0]) {
      case 'h': return { t: 'h', text: e[1] }
      case 'p': return { t: 'p', text: e[1], narrationId: `${activityId}-${String(++n).padStart(2, '0')}` }
      case 'note': return { t: 'note', text: e[1] }
      case 'cue': return { t: 'cue', segmentId: e[1], label: e[2] }
      case 'sig': return { t: 'sig', signalId: e[1], label: e[2] }
    }
  })
}

export const MIDAUTUMN: Theme = {
  id: 'midautumn',
  title: { zh: '中秋节', en: 'Mid-Autumn Festival' },
  season: '秋',
  song: {
    name: '中秋节', by: '金幸', file: 'audio/theme-zhongqiu.mp3',
    lyrics: [
      '八月十五月儿圆，\n家人朋友来团圆。\n中秋节，吃月饼，\n抬起头赏月，\n真呀么真高兴。',
      '嫦娥奔月，\n玉兔捣药，\n吴刚伐桂，故事多。',
      '秋高气爽月光下，\n桂花飘香乐哈哈。\n入梦乡，不说话，\n飞上天那月宫，\n去呀么去玩耍。',
    ],
  },
  signalSets: {
    l2: [
      { id: 'yuezhen', name: { zh: '月震', en: 'Moonquake' }, sub: '月亮 · 轰隆隆', file: 'audio/signal-yuezhen.mp3', art: 'moon' },
      { id: 'liuxing', name: { zh: '流星', en: 'Meteor' }, sub: '咻！躲开', file: 'audio/signal-liuxing.mp3', art: 'meteor' },
    ],
    l3: [
      { id: 'yunzheyue', name: { zh: '云遮月', en: 'Cloud over moon' }, sub: 'Level 3 信号', file: 'audio/signal-yunzheyue.mp3', art: 'cloud' },
      { id: 'yueguang', name: { zh: '月光闪耀', en: 'Moonlight' }, sub: 'Level 3 信号', file: 'audio/signal-yueguang.mp3', art: 'sparkle' },
    ],
  },
  activityIds: ['change', 'yutu', 'wugang', 'xinjiezou'],
}

export const MIDAUTUMN_ACTIVITIES: Activity[] = [
  {
    id: 'change', kind: 'theme-core', themeId: 'midautumn', level: 'L2',
    title: { zh: '嫦娥奔月', en: "Chang'e flies to the moon" },
    tagline: { zh: '飘 · 走 · 跳舞：三种时值，一个故事', en: 'Float, walk, dance: three durations in one story' },
    objectives: ['rhythm.duration.long', 'rhythm.duration.beat', 'rhythm.duration.short', 'expression.contrast'],
    minutes: 15,
    segments: [
      { id: 'piao', name: { zh: '嫦娥飘', en: 'Float' }, file: 'audio/change-piao.mp3', img: 'img/change-piao.png', bars: ['l'], objectives: ['rhythm.duration.long'] },
      { id: 'zou', name: { zh: '嫦娥走', en: 'Walk' }, file: 'audio/change-zou.mp3', img: 'img/change-zou.png', bars: ['m'], objectives: ['rhythm.duration.beat'] },
      { id: 'tiaowu', name: { zh: '嫦娥跳舞', en: 'Dance' }, file: 'audio/change-tiaowu.mp3', img: 'img/change-tiaowu.png', bars: ['s', 's'], objectives: ['rhythm.duration.short'] },
    ],
    signalSetId: 'l2',
    teachingPoint: {
      zh: '先让孩子只用身体回应“飘”，再加入“走”，最后加入“跳舞”。切换时不要预告，让孩子靠耳朵判断。第三、五层是真正的评估点：谁在听，谁在记顺序。',
      en: 'Introduce float alone, then walk, then dance. Switch without announcing; the children must decide by ear. Layers 3 and 5 are the real assessment moments.',
    },
    materials: [{ zh: '长丝巾（飘）', en: 'Long scarves (float)' }, { zh: '开阔的地面空间', en: 'Open floor space' }, { zh: '嫦娥三张图卡', en: "Three Chang'e picture cards" }],
    variations: [
      { instrument: { zh: '丝巾', en: 'Scarf' }, note: { zh: '飘 = 丝巾在头顶画大圆；走 = 丝巾拖在身后；跳舞 = 丝巾在身前抖动', en: 'Float: big circles overhead; walk: trail behind; dance: shake in front' } },
      { instrument: { zh: '手鼓', en: 'Hand drum' }, note: { zh: '老师用鼓敲出当前时值，孩子先听鼓再听音乐，帮助过渡', en: 'Teacher taps the current duration on the drum as a bridge into the music' } },
      { instrument: { zh: '无道具', en: 'No props' }, note: { zh: '只用脚步：踮脚慢移、正常走、小碎步', en: 'Feet only: tiptoe glide, walk, tiny quick steps' } },
    ],
    story: story('change', [
      ['h', '第一层｜飘'],
      ['p', '嫦娥吃下了仙丹。过了一会儿，她忽然觉得自己的身体变得越来越轻，越来越轻……长长的裙摆轻轻地飘了起来。咦？这是怎么回事？紧接着，嫦娥的双脚也慢慢离开了地面，她真的飘起来了！'],
      ['cue', 'piao', '飘 ①'],
      ['p', '嫦娥轻轻地向上飘，慢慢飘上了天空。她越飘越高，低头一看，刚才还在身边的房子变小了，树也变小了，远处的山好像也变得小小的。可是嫦娥还在继续向上升……'],
      ['cue', 'piao', '飘 ②'],
      ['p', '她越飘越高，越飘越远。渐渐地，天空变暗了，嫦娥来到了高高的夜空。一颗、两颗、三颗……好多星星在她身边亮了起来。就在星星的前面，她突然看见，哇，好大、好亮的月亮！嫦娥向着月亮继续飘去。'],
      ['cue', 'piao', '飘 ③'],
      ['p', '越来越近，越来越近……终于，她轻轻地落在了月亮上。'],
      ['h', '第二层｜走'],
      ['p', '嫦娥站稳了脚，看看四周。脚下是一片银白色的月光，周围安安静静的。远处，好像有一座宫殿。“那是什么地方？”嫦娥决定过去看看。'],
      ['cue', 'zou', '走 ①'],
      ['p', '她一步一步走到宫殿前，抬起头，好高的大门呀！嫦娥轻轻推开门，里面静悄悄的，一个人也没有。她很好奇，决定进去看看。'],
      ['cue', 'zou', '走 ②'],
      ['p', '嫦娥这里走走，那里看看，慢慢走进了月宫。走着走着，她发现前面有一扇大大的窗户，于是向窗边走去。'],
      ['cue', 'zou', '走 ③'],
      ['p', '她来到窗前，向很远很远的地方望去。远处，有一个小小的、熟悉的世界，那就是她刚刚离开的家。'],
      ['h', '第三层｜飘 + 走'],
      ['p', '嫦娥很快发现，在月宫里有一件特别奇妙的事情：她可以在月宫里一步一步地走，可是有时候身体忽然变得轻轻的，她又会慢慢飘起来。等双脚轻轻落到地面，她又可以继续向前走。'],
      ['p', '听听音乐，嫦娥现在是在走，还是飘起来了呢？'],
      ['cue', 'piao', '飘'], ['cue', 'zou', '走'],
      ['note', '此处不再加入旁白，直接沿用“飘”和“走”音乐，由老师自由切换。'],
      ['h', '第四层｜加入跳舞'],
      ['p', '日子一天天过去。月宫虽然很美，可是这里实在太安静了。嫦娥想：“每天只有我一个人，我还可以做些什么呢？”她忽然想起来，我最喜欢跳舞呀！于是嫦娥张开长长的衣袖，在月光下跳起了舞。'],
      ['cue', 'tiaowu', '跳舞 ①'],
      ['p', '跳完一支舞，嫦娥开心极了。原来一个人在月宫，也可以这么好玩！她换了一个地方，又跳起了另一支舞。'],
      ['cue', 'tiaowu', '跳舞 ②'],
      ['p', '月亮越来越亮，嫦娥看着自己的影子落在银白色的地面上。“再来一次！”'],
      ['cue', 'tiaowu', '跳舞 ③'],
      ['h', '第五层｜飘 + 走 + 跳舞'],
      ['p', '从这以后，嫦娥慢慢习惯了月宫里的生活。有时候，她喜欢在月宫里到处走一走；有时候走着走着，身体忽然变得轻轻的，她就飘了起来；还有的时候，她的心里好像响起了音乐，于是就在月光下跳起舞来。'],
      ['p', '仔细听听音乐，这时候，嫦娥在干什么呢？'],
      ['cue', 'piao', '飘'], ['cue', 'zou', '走'], ['cue', 'tiaowu', '跳舞'],
      ['note', '自由切换三种已经熟悉的音乐。可以改变顺序、连续重复同一种音乐，或逐渐加快切换，让孩子真正通过聆听判断，而不是记忆顺序。'],
      ['h', '结尾'],
      ['p', '最后，音乐慢慢安静下来。嫦娥走到月宫的窗前，抬头看看星星，又低头看看遥远的人间。从那以后，她就住在了月宫里。每当夜晚来临，人们抬起头，看见天空中那一轮又大、又圆、又亮的月亮，就会想起，住在月宫里的嫦娥。'],
    ]),
  },
  {
    id: 'yutu', kind: 'theme-core', themeId: 'midautumn', level: 'L2',
    title: { zh: '玉兔捣药', en: 'The Jade Rabbit' },
    tagline: { zh: '看 · 跳 · 捣药，加上两个随时发生的信号', en: 'Look, hop, pound, plus two surprise signals' },
    objectives: ['rhythm.duration.long', 'rhythm.duration.beat', 'rhythm.duration.short', 'expression.accent', 'expression.contrast'],
    minutes: 15,
    segments: [
      { id: 'kan', name: { zh: '玉兔看', en: 'Look' }, file: 'audio/yutu-kan.mp3', img: 'img/yutu-kan.png', bars: ['l'], objectives: ['rhythm.duration.long'] },
      { id: 'tiao', name: { zh: '玉兔跳', en: 'Hop' }, file: 'audio/yutu-tiao.mp3', img: 'img/yutu-tiao.png', bars: ['m'], objectives: ['rhythm.duration.beat'] },
      { id: 'daoyao', name: { zh: '玉兔捣药', en: 'Pound' }, file: 'audio/yutu-daoyao.mp3', img: 'img/yutu-daoyao.png', bars: ['s', 's'], objectives: ['rhythm.duration.short'] },
    ],
    signalSetId: 'l2',
    teachingPoint: {
      zh: '同样的三种时值换了角色，是复习也是迁移。两个 Side Signal 不固定位置：在任何音乐里突然触发，结束后回到原来的音乐。观察谁在信号后能回到原来的动作。',
      en: 'Same three durations, new character: review and transfer. Trigger the two side signals anywhere; watch who returns to the previous movement afterwards.',
    },
    materials: [{ zh: '玉兔图卡', en: 'Rabbit picture cards' }, { zh: '一个“药臼”（任何容器）', en: 'A "mortar" (any container)' }],
    variations: [
      { instrument: { zh: '筷子 / 节奏棒', en: 'Chopsticks / rhythm sticks' }, note: { zh: '捣药 = 敲地板；看 = 举高不动；跳 = 轻点膝盖', en: 'Pound: tap floor; look: hold still high; hop: tap knees' } },
      { instrument: { zh: '刮胡', en: 'Guiro' }, note: { zh: '老师用刮胡表示“看”的长音，孩子只听刮胡判断何时停下来看', en: 'Guiro carries the long look; children freeze to look on the scrape' } },
    ],
    story: story('yutu', [
      ['p', '嫦娥一个人住在月宫里，虽然每天可以在月亮上走一走、飘一飘、跳跳舞，可是时间久了，她还是觉得有一点孤单。于是，有一只小兔子来到了月亮上，陪嫦娥一起生活。它就是，玉兔。'],
      ['h', '第一层｜看'],
      ['p', '玉兔第一次来到月亮，什么都没有见过。它刚刚站稳，就竖起两只长长的耳朵，睁大眼睛，这里是什么地方呀？它先向这边看看，又向那边看看。远处银白色的月光下面，好像有什么东西……'],
      ['cue', 'kan', '看 ①'],
      ['p', '玉兔东看看、西看看，什么都觉得新鲜。走着走着，它发现前面有一座好大的宫殿。“咦？这里面会有什么呢？”玉兔把脑袋探过去，仔仔细细地看。'],
      ['cue', 'kan', '看 ②'],
      ['p', '原来，这就是嫦娥住的月宫！玉兔继续往里面看，忽然发现月宫深处好像还藏着什么东西。“那又是什么？”'],
      ['cue', 'kan', '看 ③'],
      ['h', '第二层｜跳'],
      ['p', '玉兔看了半天，终于忍不住了：“我要过去看看！”可是兔子怎么赶路呢？当然是，跳！'],
      ['cue', 'tiao', '跳 ①'],
      ['p', '玉兔跳过月宫的大门，跳过银白色的月光，一蹦一跳地向前跑。跳着跳着，它发现前面好像还有一个院子。里面会不会藏着更有趣的东西？玉兔赶紧跳过去看看！'],
      ['cue', 'tiao', '跳 ②'],
      ['p', '它越跳越开心，一会儿跳到这里，一会儿又跳到那里。忽然，它看见远处有一个奇怪的影子。“那是什么呀？”'],
      ['cue', 'tiao', '跳 ③'],
      ['note', '到这里可以进入 看 / 跳 自由切换。玉兔一会儿停下来仔细看看，一会儿发现了什么，又赶紧跳过去。接下来它是在“看”，还是在“跳”，让孩子直接听音乐判断。'],
      ['cue', 'kan', '看'], ['cue', 'tiao', '跳'],
      ['h', '第三层｜发现捣药工具'],
      ['p', '玉兔跳到了那个奇怪的影子旁边，停下来仔细一看，地上放着一个大大的药臼，还有一根长长的药杵。“这是什么呀？”玉兔拿起药杵，试着往药臼里，咚！哎呀，好大的声音！它又试了一下。咚、咚、咚……原来，这是用来捣药的！'],
      ['cue', 'daoyao', '捣药 ①'],
      ['p', '玉兔越捣越有劲。一下、一下，每一下都要稳稳地落进药臼里。捣了一会儿，它低头闻了闻，嗯……好像还没有做好。“那我再捣一会儿！”'],
      ['cue', 'daoyao', '捣药 ②'],
      ['p', '这一次，玉兔认真地把药捣呀、捣呀……终于，药做好了！'],
      ['h', '第四层｜看 + 跳 + 捣药'],
      ['p', '从这以后，玉兔也在月宫里住了下来。它每天都忙忙碌碌的：有时候，它竖起长长的耳朵，在月宫里到处看看；发现了什么有趣的东西，就赶紧跳过去；到了做药的时候，它又拿起长长的药杵，认真地捣起药来。'],
      ['p', '可是现在，玉兔到底在做什么呢？仔细听音乐，它是在看？在跳？还是在捣药？'],
      ['cue', 'kan', '看'], ['cue', 'tiao', '跳'], ['cue', 'daoyao', '捣药'],
      ['h', 'Side Signals｜随时发生的小意外'],
      ['p', '有时候，它正看得入神，咻！一颗流星突然划过天空！玉兔吓了一跳，赶紧躲开！'],
      ['sig', 'liuxing', '流星'],
      ['p', '还有时候，它正在跳、正在看，甚至正在认真捣药……突然，脚下传来：轰隆隆隆……“怎么回事？！”原来，月震来了！玉兔跟着月亮摇呀摇、晃呀晃……直到月亮重新安静下来，它才继续刚才的事情。'],
      ['sig', 'yuezhen', '月震'],
      ['note', '这两个 Side Signals 不需要固定放在 Storyline 的某一个位置。老师可以在“看 / 跳 / 捣药”的任何音乐中突然触发，结束以后再回到原来的音乐。'],
      ['h', 'Ending'],
      ['p', '一天的工作终于结束了。玉兔放下药杵，蹦蹦跳跳地回到了嫦娥身边。从此以后，安静的月宫里不再只有嫦娥一个人。嫦娥有了一个小伙伴，而月亮上，也多了一只每天东看看、西跳跳，还忙着捣药的小玉兔。'],
    ]),
  },
  {
    id: 'wugang', kind: 'theme-core', themeId: 'midautumn', level: 'L3',
    title: { zh: '吴刚伐桂', en: 'Wu Gang and the osmanthus tree' },
    tagline: { zh: '四拍子 → 三拍子 → 二拍子，越砍越勤', en: 'Four, three, two: the meter gets busier' },
    objectives: ['rhythm.meter.quadruple', 'rhythm.meter.triple', 'rhythm.meter.duple', 'expression.contrast'],
    minutes: 12,
    segments: [
      { id: 'w4', name: { zh: '四拍子', en: 'Four' }, file: 'audio/wugang-4.mp3', glyph: '4', bars: ['m', 'm', 'm', 'm'], objectives: ['rhythm.meter.quadruple'] },
      { id: 'w3', name: { zh: '三拍子', en: 'Three' }, file: 'audio/wugang-3.mp3', glyph: '3', bars: ['m', 'm', 'm'], objectives: ['rhythm.meter.triple'] },
      { id: 'w2', name: { zh: '二拍子', en: 'Two' }, file: 'audio/wugang-2.mp3', glyph: '2', bars: ['m', 'm'], objectives: ['rhythm.meter.duple'] },
    ],
    signalSetId: 'l3',
    teachingPoint: {
      zh: '重拍 = 斧头落下。先让孩子找到每组的第一下，再数拍。顺序按旁白稿：四 → 三 → 二（越砍越勤），最后自由切换。不要先说“这是三拍子”，让身体先发现。',
      en: 'The downbeat is the axe landing. Find the first beat of each group before counting. Order 4 → 3 → 2, then free switching. Let the body discover the meter before naming it.',
    },
    materials: [{ zh: '一件“斧头”道具或拍手代替', en: 'An "axe" prop, or clapping' }, { zh: '白板：画出 4 / 3 / 2 的分组', en: 'Whiteboard: draw the 4 / 3 / 2 groupings' }],
    variations: [
      { instrument: { zh: '鼓', en: 'Drum' }, note: { zh: '只在重拍敲鼓，其余拍子拍腿', en: 'Drum on the downbeat only, pat thighs on the rest' } },
      { instrument: { zh: '身体', en: 'Body' }, note: { zh: '重拍跺脚，弱拍拍手；换拍子时让孩子先察觉再跟上', en: 'Stamp the downbeat, clap the rest; let children notice the change before following' } },
    ],
    story: story('wugang', [
      ['h', '第一层｜四拍子'],
      ['p', '月宫里长着一棵神奇的桂花树，又高又大，还开满了香香的桂花。最神奇的是，不管被砍开多大的口子，过不了多久，它都会慢慢合起来，重新长好。吴刚看了看高高的桂花树，又看了看手里的斧头：“我一定要把它砍下来！”说完，他举起斧头，用力地砍了起来……'],
      ['cue', 'w4', '四拍子'],
      ['h', '第二层｜三拍子'],
      ['p', '砍了一会儿，吴刚停下来一看：“咦？刚才明明已经砍开了，怎么又长回去了？”吴刚想了想：“这样不行，我得换一种方法。要是砍得勤一点，也许它就来不及长回去了！”说完，他重新握紧斧头，又开始了……'],
      ['cue', 'w3', '三拍子'],
      ['h', '第三层｜二拍子'],
      ['p', '吴刚砍呀砍，心想：“这一次总该成功了吧？”可是低头一看，什么？桂花树又长好了！吴刚可不服气：“还不够！这一次我要砍得更勤一点，看看你还能不能这么快长回来！”他握紧斧头，准备再试一次……'],
      ['cue', 'w2', '二拍子'],
      ['h', '第四层｜自由切换'],
      ['p', '可是等吴刚停下来，那棵桂花树还是好好地站在那里。吴刚看看桂花树，又看看手里的斧头：“刚才的几种方法我都试过了，到底哪一种最好呢？”他想了想：“有了！我把它们都试一试！”仔细听，这一次，吴刚会怎么挥动他的斧头呢？'],
      ['cue', 'w2', '二拍子'], ['cue', 'w3', '三拍子'], ['cue', 'w4', '四拍子'],
    ]),
  },
  {
    id: 'xinjiezou', kind: 'theme-core', themeId: 'midautumn', level: 'L3', experimental: true,
    title: { zh: '新节奏', en: 'New rhythm patterns' },
    tagline: { zh: '嫦娥与玉兔的混合节奏型，带引导 / 纯音乐两版', en: 'Mixed patterns, guided and pure versions' },
    objectives: ['rhythm.pattern.mixed'],
    minutes: 8,
    segments: [
      { id: 'cg', name: { zh: '嫦娥 带引导', en: "Chang'e guided" }, file: 'audio/l3-change-guided.mp3', img: 'img/change-zou.png', bars: ['m', 's', 's'], sub: '新节奏 · 有口令引导', objectives: ['rhythm.pattern.mixed'] },
      { id: 'cp', name: { zh: '嫦娥 纯音乐', en: "Chang'e pure" }, file: 'audio/l3-change-pure.mp3', img: 'img/change-piao.png', bars: ['m', 's', 's'], sub: '新节奏 · 纯音乐', objectives: ['rhythm.pattern.mixed'] },
      { id: 'yg', name: { zh: '玉兔 带引导', en: 'Rabbit guided' }, file: 'audio/l3-yutu-guided.mp3', img: 'img/yutu-tiao.png', bars: ['s', 's', 'm'], sub: '新节奏 · 有口令引导', objectives: ['rhythm.pattern.mixed'] },
      { id: 'yp', name: { zh: '玉兔 纯音乐', en: 'Rabbit pure' }, file: 'audio/l3-yutu-pure.mp3', img: 'img/yutu-kan.png', bars: ['s', 's', 'm'], sub: '新节奏 · 纯音乐', objectives: ['rhythm.pattern.mixed'] },
    ],
    signalSetId: 'l3',
    teachingPoint: { zh: '先用带引导版本建立节奏型，再换纯音乐版检验。时值条为占位，等 Xing 给出最终时值。', en: 'Build the pattern with the guided version, then test with the pure one. Bars are placeholders.' },
    materials: [],
    variations: [],
    story: story('xinjiezou', [
      ['note', 'Level 3 文件夹里的「嫦娥新节奏」「玉兔新节奏」各有带引导和纯音乐两个版本，先放进来方便课上试。还没有旁白稿。'],
    ]),
  },
]
