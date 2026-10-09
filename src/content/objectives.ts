import type { Objective } from './types'

// HeartFlow's five elements: Rhythm · Pitch · Timbre · Expression · Structure.
// Rhythm is the first-phase focus; the rest exist so the library can grow without a schema change.
export const OBJECTIVES: Objective[] = [
  // Rhythm: duration
  { code: 'rhythm.duration.long',  domain: 'rhythm', label: { zh: '长时值（二分音符感）', en: 'Sustained / half-note feel' }, short: { zh: '长时值', en: 'Sustained' }, color: 'lilac' },
  { code: 'rhythm.duration.beat',  domain: 'rhythm', label: { zh: '一拍（四分音符 · 走）', en: 'Beat / quarter-note walking' }, short: { zh: '一拍', en: 'Beat' }, color: 'moon' },
  { code: 'rhythm.duration.short', domain: 'rhythm', label: { zh: '短短（八分音符 · 跑）', en: 'Division / eighth-note running' }, short: { zh: '短短', en: 'Division' }, color: 'rose' },
  // Rhythm: meter
  { code: 'rhythm.meter.duple',     domain: 'rhythm', label: { zh: '二拍子', en: 'Duple meter' },     short: { zh: '二拍子', en: '2' }, color: 'rose' },
  { code: 'rhythm.meter.triple',    domain: 'rhythm', label: { zh: '三拍子', en: 'Triple meter' },    short: { zh: '三拍子', en: '3' }, color: 'violet' },
  { code: 'rhythm.meter.quadruple', domain: 'rhythm', label: { zh: '四拍子', en: 'Quadruple meter' }, short: { zh: '四拍子', en: '4' }, color: 'jade' },
  // Rhythm: patterns and pulse
  { code: 'rhythm.pattern.mixed',   domain: 'rhythm', label: { zh: '混合节奏型（一拍 + 短短）', en: 'Mixed rhythmic pattern' }, short: { zh: '节奏型', en: 'Pattern' }, color: 'violet' },
  { code: 'rhythm.pulse.tempo',     domain: 'rhythm', label: { zh: '速度与脉搏感', en: 'Pulse and tempo' }, short: { zh: '脉搏', en: 'Pulse' }, color: 'moon' },
  // Expression
  { code: 'expression.contrast',    domain: 'expression', label: { zh: '对比与切换（听 → 辨 → 动）', en: 'Contrast and switching' }, short: { zh: '对比切换', en: 'Contrast' }, color: 'jade' },
  { code: 'expression.accent',      domain: 'expression', label: { zh: '突发事件与反应（信号）', en: 'Sudden events and reaction' }, short: { zh: '信号反应', en: 'Signals' }, color: 'rose' },
  { code: 'expression.dynamics',    domain: 'expression', label: { zh: '力度', en: 'Dynamics' }, short: { zh: '力度', en: 'Dynamics' }, color: 'lilac' },
  // Structure
  { code: 'structure.phrase',       domain: 'structure', label: { zh: '乐句与呼吸', en: 'Phrase' }, short: { zh: '乐句', en: 'Phrase' }, color: 'lilac' },
  { code: 'structure.form',         domain: 'structure', label: { zh: '曲式（主题歌）', en: 'Form' }, short: { zh: '曲式', en: 'Form' }, color: 'violet' },
  // Timbre
  { code: 'timbre.instrument',      domain: 'timbre', label: { zh: '乐器音色', en: 'Instrument timbre' }, short: { zh: '音色', en: 'Timbre' }, color: 'moon' },
  // Pitch (own path)
  { code: 'pitch.pattern.sol-mi',   domain: 'pitch', label: { zh: '音高型 sol–mi', en: 'Pitch pattern sol–mi' }, short: { zh: 'sol–mi', en: 'sol–mi' }, color: 'jade' },
  { code: 'pitch.scale.major',      domain: 'pitch', label: { zh: '大调音阶', en: 'Major scale' }, short: { zh: '大调音阶', en: 'Major scale' }, color: 'jade' },
]

export const DOMAIN_LABEL: Record<Objective['domain'], { zh: string; en: string }> = {
  rhythm: { zh: '节奏', en: 'Rhythm' },
  pitch: { zh: '音高', en: 'Pitch' },
  timbre: { zh: '音色', en: 'Timbre' },
  expression: { zh: '表现', en: 'Expression' },
  structure: { zh: '结构', en: 'Structure' },
}
