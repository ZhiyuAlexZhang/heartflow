import { Icon, type IconName } from './Icon'

// The v0.5 pages used multi-color illustrated icons. v0.7 has one icon set in one color, so this is
// now a thin adapter: the old names map onto the line icons, drawn in brand blue on a pale tile.
export type FlatName = 'method' | 'settings' | 'book' | 'cards' | 'music' | 'moon' | 'mic' | 'note' | 'link' | 'pen' | 'eye' | 'star' | 'clock' | 'check' | 'play' | 'drum' | 'scarf' | 'flag' | 'board' | 'heart' | 'trophy' | 'lock'

const MAP: Record<FlatName, IconName> = {
  method: 'body', settings: 'settings', book: 'book', cards: 'cards', music: 'music', moon: 'moon', mic: 'mic', note: 'note', link: 'link',
  pen: 'pen', eye: 'eye', star: 'star', clock: 'clock', check: 'checkCircle', play: 'play', drum: 'tap', scarf: 'sparkle', flag: 'flag',
  board: 'board', heart: 'heart', trophy: 'headphones', lock: 'lock',
}

export function Flat({ name, size = 32, tone }: { name: FlatName; size?: number; tone?: 'white' | 'grey' }) {
  if (tone === 'white') return <Icon name={MAP[name]} size={Math.round(size * 0.7)} strokeWidth={2.25} />
  return (
    <span className="inline-grid place-items-center rounded-[10px] shrink-0" style={{ width: size, height: size, background: tone === 'grey' ? 'var(--surface-2)' : 'var(--color-blue-50)', color: tone === 'grey' ? 'var(--text-3)' : 'var(--color-brand-ink)' }} aria-hidden="true">
      <Icon name={MAP[name]} size={Math.round(size * 0.58)} strokeWidth={2.25} />
    </span>
  )
}
