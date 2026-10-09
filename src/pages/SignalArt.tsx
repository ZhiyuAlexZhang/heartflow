// Signal illustrations, ported from the prototype and recolored to the palette (moon / lilac).
export function SignalArt({ kind }: { kind: 'moon' | 'meteor' | 'cloud' | 'sparkle' }) {
  const M = '#FFCF5C', M2 = '#E6B23A', L = '#B7B2EE', L2 = '#E9E7FA'
  switch (kind) {
    case 'moon': return (
      <svg viewBox="0 0 100 100" aria-hidden="true" className="w-full h-full">
        <circle cx="50" cy="52" r="28" fill={M} /><circle cx="40" cy="44" r="5" fill={M2} opacity=".7" /><circle cx="58" cy="60" r="7" fill={M2} opacity=".7" /><circle cx="60" cy="40" r="3" fill={M2} opacity=".7" />
        <g stroke={L} strokeWidth="4" strokeLinecap="round" fill="none"><path d="M8 30 q6 -8 12 0 t12 0" /><path d="M68 22 q6 -8 12 0 t12 0" /><path d="M10 78 q6 -8 12 0 t12 0" /><path d="M66 84 q6 -8 12 0 t12 0" /></g>
      </svg>)
    case 'meteor': return (
      <svg viewBox="0 0 100 100" aria-hidden="true" className="w-full h-full">
        <path d="M14 22 L70 62" stroke={L} strokeWidth="10" strokeLinecap="round" opacity=".5" /><path d="M22 18 L72 58" stroke={M} strokeWidth="5" strokeLinecap="round" />
        <polygon points="74,52 86,60 80,72 72,66 66,74 60,60 48,58 60,50 62,38 70,48" fill={M} /><circle cx="24" cy="78" r="2.5" fill={M} /><circle cx="86" cy="24" r="2" fill={M} /><circle cx="40" cy="90" r="1.8" fill={M} />
      </svg>)
    case 'cloud': return (
      <svg viewBox="0 0 100 100" aria-hidden="true" className="w-full h-full">
        <circle cx="58" cy="40" r="24" fill={M} /><path d="M22 70 a14 14 0 0 1 6 -27 a18 18 0 0 1 34 -4 a13 13 0 0 1 18 12 a12 12 0 0 1 -2 19 z" fill={L} /><path d="M26 66 a10 10 0 0 1 4 -19 a14 14 0 0 1 26 -3 a10 10 0 0 1 14 9 a9 9 0 0 1 -1 13 z" fill={L2} />
      </svg>)
    case 'sparkle': return (
      <svg viewBox="0 0 100 100" aria-hidden="true" className="w-full h-full">
        <circle cx="50" cy="52" r="22" fill={M} /><g fill={M}><polygon points="50,6 54,20 68,24 54,28 50,42 46,28 32,24 46,20" /><polygon points="84,54 86,62 94,64 86,66 84,74 82,66 74,64 82,62" /><polygon points="16,60 18,66 24,68 18,70 16,76 14,70 8,68 14,66" /><polygon points="70,86 71,90 75,91 71,92 70,96 69,92 65,91 69,90" /></g>
      </svg>)
  }
}
