import type { Track } from './types'

// Movement Music Library (律动音乐库). Purpose-made basic movement music is not here yet; each slot
// borrows the closest theme track so the tap-tempo workflow can be tried now. bpm is the pulse a
// teacher taps while watching the children (half-note feel for sustained, quarter for walking,
// eighths for running). Measured with librosa: Xing's tracks sit on a ~89 BPM quarter pulse.
export const TRACKS: Track[] = [
  { id: 'sustained', slot: { zh: '长时值', en: 'Sustained' }, name: { zh: '长时值', en: 'Sustained' }, meter: '2/4', bars: ['l'], bpm: 45, file: 'audio/change-piao.mp3', objectives: ['rhythm.duration.long'], borrowed: '嫦娥飘' },
  { id: 'half', slot: { zh: '二分音符感', en: 'Half-note feel' }, name: { zh: '二分音符', en: 'Half note' }, meter: '4/4', bars: ['l'], bpm: 45, file: 'audio/yutu-kan.mp3', objectives: ['rhythm.duration.long'], borrowed: '玉兔看' },
  { id: 'walk', slot: { zh: '四分音符', en: 'Walking' }, name: { zh: '走', en: 'Walk' }, meter: '4/4', bars: ['m'], bpm: 89, file: 'audio/change-zou.mp3', objectives: ['rhythm.duration.beat'], borrowed: '嫦娥走' },
  { id: 'march', slot: { zh: '行进', en: 'Marching' }, name: { zh: '行进', en: 'March' }, meter: '2/4', bars: ['m', 'm'], bpm: 89, file: 'audio/yutu-tiao.mp3', objectives: ['rhythm.duration.beat', 'rhythm.meter.duple'], borrowed: '玉兔跳' },
  { id: 'run', slot: { zh: '八分音符', en: 'Running' }, name: { zh: '跑', en: 'Run' }, meter: '2/4', bars: ['s', 's'], bpm: 178, file: 'audio/change-tiaowu.mp3', objectives: ['rhythm.duration.short'], borrowed: '嫦娥跳舞' },
  { id: 'quick', slot: { zh: '快速小跑', en: 'Quick' }, name: { zh: '小跑', en: 'Quick run' }, meter: '2/4', bars: ['s', 's'], bpm: 178, file: 'audio/yutu-daoyao.mp3', objectives: ['rhythm.duration.short'], borrowed: '玉兔捣药' },
  { id: 'duple', slot: { zh: '二拍子', en: 'Duple' }, name: { zh: '二拍子', en: 'Duple' }, meter: '2/4', bars: ['m', 'm'], bpm: 89, file: 'audio/wugang-2.mp3', objectives: ['rhythm.meter.duple'], borrowed: '吴刚 二拍子' },
  { id: 'triple', slot: { zh: '三拍子', en: 'Triple' }, name: { zh: '三拍子', en: 'Triple' }, meter: '3/4', bars: ['m', 'm', 'm'], bpm: 89, file: 'audio/wugang-3.mp3', objectives: ['rhythm.meter.triple'], borrowed: '吴刚 三拍子' },
  { id: 'quad', slot: { zh: '四拍子', en: 'Quadruple' }, name: { zh: '四拍子', en: 'Quadruple' }, meter: '4/4', bars: ['m', 'm', 'm', 'm'], bpm: 89, file: 'audio/wugang-4.mp3', objectives: ['rhythm.meter.quadruple'], borrowed: '吴刚 四拍子' },
]
