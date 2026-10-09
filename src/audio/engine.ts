/**
 * HeartFlow audio engine.
 *
 * Framework-agnostic port of the prototype's Web Audio code. The engine knows nothing about
 * lessons or the library: it deals in *files* (URLs) and opaque ids, and reports its state
 * through subscribe(). Two slots exist at any time:
 *
 *   bed  - the one continuous thing (a main loop, the theme song, a library track)
 *   fore - a short thing on top (a side signal or a narration clip)
 *
 * Starting a bed fades out a running fore. Starting a fore ducks or pauses the bed and brings
 * it back afterwards. All timings below come from the teacher's feedback; keep them.
 */

export const XF = 0.35 // loop crossfade seconds
export const SWITCH = 0.3 // main-to-main switch: outgoing fade-out time
export const ATTACK = 0.12 // incoming fade-in on a switch (short, so the first beat lands on time)
export const DUCK = 0.18 // bed gain under a signal
export const SILENCE = 0.006 // trim threshold (about -44 dB)

export type BedKind = 'loop' | 'media'
export type Mode = 'duck' | 'pause'

export interface BedSpec {
  id: string
  file: string
  kind: BedKind
  /** media only: loop the element */
  loop?: boolean
  /** media only: playbackRate follows the engine rate */
  rate?: boolean
}

export interface ForeSpec {
  id: string
  file: string
  kind: 'oneshot' | 'media'
  /** narration: always pause the bed, whatever the mode */
  pausesBed?: boolean
}

export interface EngineState {
  ready: boolean
  /** preload progress 0..1 */
  progress: number
  bedId: string | null
  foreId: string | null
  /** true when togglePause() stopped things and the next call can resume */
  paused: boolean
  /** 0.6..1.5 playback rate for rate-controlled media beds */
  rate: number
  /** what a signal does to the bed */
  mode: Mode
  /** last tapped tempo reading, taps in the current gesture */
  tapBpm: number | null
  tapCount: number
  /** files that failed to load, decode or play */
  missing: string[]
}

type Listener = (s: EngineState) => void

interface BufferEntry {
  buffer: AudioBuffer
  start: number
  end: number
}

/** A remembered bed: what was playing and where, so it can be brought back later. */
interface BedMemo {
  spec: BedSpec
  pos: number
}

interface Player {
  readonly kind: 'loop' | 'oneshot' | 'media'
  onended: (() => void) | null
  start(fade: number, offset: number): void
  stop(fade: number): void
  duck(to: number, secs: number): void
  /** 0..1 */
  position(): number
  /** seconds into the material, used to resume */
  offset(): number
}

// ---------------------------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------------------------

/** Find the first/last non-silent sample so loops and signals do not carry dead air. */
function trimBounds(buf: AudioBuffer): { start: number; end: number } {
  const n = buf.length
  const chs = buf.numberOfChannels
  const data: Float32Array[] = []
  for (let c = 0; c < chs; c++) data.push(buf.getChannelData(c))
  let s = 0
  let e = n - 1
  const STEP = 64
  scanS: for (; s < n; s += STEP)
    for (let c = 0; c < chs; c++) if (data[c][s] > SILENCE || data[c][s] < -SILENCE) break scanS
  scanE: for (; e > s; e -= STEP)
    for (let c = 0; c < chs; c++) if (data[c][e] > SILENCE || data[c][e] < -SILENCE) break scanE
  s = Math.max(0, s - STEP)
  e = Math.min(n - 1, e + STEP)
  return {
    start: Math.max(0, s / buf.sampleRate - 0.005),
    end: Math.min(buf.duration, e / buf.sampleRate + 0.05),
  }
}

const yieldToUI = () => new Promise<void>((r) => setTimeout(r, 0))

// Equal-power crossfade curves for loop iterations.
const CURVE_N = 64
const fadeIn = new Float32Array(CURVE_N)
const fadeOut = new Float32Array(CURVE_N)
for (let i = 0; i < CURVE_N; i++) {
  const t = i / (CURVE_N - 1)
  fadeIn[i] = Math.sin((t * Math.PI) / 2)
  fadeOut[i] = Math.cos((t * Math.PI) / 2)
}

/** Lane gain helper. Linear ramps only: setValueCurve on a lane would conflict with later duck() calls. */
function laneRampTo(ctx: BaseAudioContext, g: GainNode, to: number, secs: number): void {
  const t = ctx.currentTime
  g.gain.cancelScheduledValues(t)
  g.gain.setValueAtTime(g.gain.value, t)
  g.gain.linearRampToValueAtTime(to, t + Math.max(0.01, secs))
}

// ---------------------------------------------------------------------------------------------
// Players
// ---------------------------------------------------------------------------------------------

/** Loop: one decoded buffer, looped forever with crossfaded iterations (main music). */
class Loop implements Player {
  readonly kind = 'loop' as const
  onended: (() => void) | null = null
  private readonly lane: GainNode
  private readonly len: number
  private nodes: AudioBufferSourceNode[] = []
  private timer: ReturnType<typeof setInterval> | null = null
  private nextTime = 0
  private startedAt = 0
  private phase0 = 0
  private dead = false

  constructor(
    private readonly ctx: AudioContext,
    private readonly entry: BufferEntry,
    master: GainNode,
  ) {
    this.lane = ctx.createGain()
    this.lane.gain.value = 0
    this.lane.connect(master)
    this.len = entry.end - entry.start
  }

  private scheduleOne(t: number, offset: number): void {
    const src = this.ctx.createBufferSource()
    src.buffer = this.entry.buffer
    const g = this.ctx.createGain()
    src.connect(g)
    g.connect(this.lane)
    const L = this.len - offset
    if (offset > 0 || this.nodes.length === 0) g.gain.setValueAtTime(1, t)
    else {
      g.gain.setValueAtTime(0, t)
      g.gain.setValueCurveAtTime(fadeIn, t, XF)
    }
    g.gain.setValueAtTime(1, t + L - XF)
    g.gain.setValueCurveAtTime(fadeOut, t + L - XF, XF)
    src.start(t, this.entry.start + offset, L)
    src.stop(t + L + 0.02)
    src.onended = () => {
      src.disconnect()
      g.disconnect()
      this.nodes = this.nodes.filter((n) => n !== src)
    }
    this.nodes.push(src)
    this.nextTime = t + L - XF
  }

  start(fade: number, offset: number): void {
    offset = Math.max(0, Math.min(offset || 0, this.len - XF - 0.5))
    const t = this.ctx.currentTime + 0.02
    this.startedAt = t
    this.phase0 = offset
    this.scheduleOne(t, offset)
    this.lane.gain.cancelScheduledValues(t)
    this.lane.gain.setValueAtTime(0, t)
    this.lane.gain.linearRampToValueAtTime(1, t + Math.max(0.01, fade))
    this.timer = setInterval(() => this.tick(), 200)
  }

  private tick(): void {
    if (this.dead) return
    while (this.nextTime < this.ctx.currentTime + 1.0) this.scheduleOne(this.nextTime, 0)
  }

  position(): number {
    const P = this.len - XF
    return ((this.ctx.currentTime - this.startedAt + this.phase0) % P) / P
  }

  offset(): number {
    return this.position() * (this.len - XF)
  }

  stop(fade: number): void {
    if (this.dead) return
    this.dead = true
    if (this.timer !== null) clearInterval(this.timer)
    laneRampTo(this.ctx, this.lane, 0, fade)
    const nodes = this.nodes
    const lane = this.lane
    setTimeout(
      () => {
        nodes.forEach((n) => {
          try {
            n.stop()
          } catch {
            /* already stopped */
          }
        })
        lane.disconnect()
      },
      (fade + 0.1) * 1000,
    )
  }

  duck(to: number, secs: number): void {
    laneRampTo(this.ctx, this.lane, to, secs)
  }
}

/** OneShot: a decoded buffer played once (side signals). */
class OneShot implements Player {
  readonly kind = 'oneshot' as const
  onended: (() => void) | null = null
  private readonly lane: GainNode
  private src: AudioBufferSourceNode | null = null
  private startAt = 0
  private endAt = 0
  private dead = false

  constructor(
    private readonly ctx: AudioContext,
    private readonly entry: BufferEntry,
    master: GainNode,
  ) {
    this.lane = ctx.createGain()
    this.lane.gain.value = 1
    this.lane.connect(master)
  }

  // Signals start at full gain and from the top: no fade, so the transient lands exactly on time.
  start(_fade: number, _offset: number): void {
    const t = this.ctx.currentTime + 0.02
    const dur = this.entry.end - this.entry.start
    const src = this.ctx.createBufferSource()
    src.buffer = this.entry.buffer
    src.connect(this.lane)
    src.start(t, this.entry.start, dur)
    this.src = src
    this.startAt = t
    this.endAt = t + dur
    src.onended = () => {
      if (!this.dead) {
        this.dead = true
        this.lane.disconnect()
        this.onended?.()
      }
    }
  }

  position(): number {
    return Math.max(0, Math.min(1, (this.ctx.currentTime - this.startAt) / (this.endAt - this.startAt)))
  }

  offset(): number {
    return Math.max(0, this.ctx.currentTime - this.startAt)
  }

  stop(fade: number): void {
    if (this.dead) return
    this.dead = true
    laneRampTo(this.ctx, this.lane, 0, fade)
    const src = this.src
    const lane = this.lane
    setTimeout(
      () => {
        try {
          src?.stop()
        } catch {
          /* already stopped */
        }
        lane.disconnect()
      },
      (fade + 0.05) * 1000,
    )
  }

  duck(to: number, secs: number): void {
    laneRampTo(this.ctx, this.lane, to, secs)
  }
}

/**
 * MediaPlayer: an <audio> element through the graph. Used for the theme song, narration and the
 * movement library, because playbackRate with preservesPitch gives tempo changes without pitch
 * changes (decoded buffers would need a time-stretcher for that). One instance per file, reused.
 */
class MediaPlayer implements Player {
  readonly kind = 'media' as const
  onended: (() => void) | null = null
  onerror: (() => void) | null = null
  readonly el: HTMLAudioElement
  private readonly lane: GainNode
  private token = 0
  private active = false

  constructor(
    private readonly ctx: AudioContext,
    readonly file: string,
    master: GainNode,
  ) {
    const el = new Audio()
    el.src = file
    el.preload = 'auto'
    el.loop = false
    try {
      el.preservesPitch = true
      const legacy = el as unknown as Record<string, unknown>
      legacy.mozPreservesPitch = true
      legacy.webkitPreservesPitch = true
    } catch {
      /* not supported */
    }
    this.el = el
    const srcNode = ctx.createMediaElementSource(el)
    this.lane = ctx.createGain()
    this.lane.gain.value = 0
    srcNode.connect(this.lane)
    this.lane.connect(master)
    el.addEventListener('ended', () => {
      if (this.active) {
        this.active = false
        this.onended?.()
      }
    })
    el.addEventListener('error', () => {
      if (this.active) {
        this.active = false
        this.onerror?.()
      }
    })
  }

  setLoop(loop: boolean): void {
    this.el.loop = loop
  }

  start(fade: number, offset: number): void {
    this.token++
    this.active = true
    // A paused element keeps its position, so only seek when the request is somewhere else.
    // (Some servers do not support Range requests; seeking then restarts from 0.)
    const want = offset || 0
    if (Math.abs((this.el.currentTime || 0) - want) > 0.75) {
      try {
        this.el.currentTime = want
      } catch {
        /* not seekable yet */
      }
    }
    const p = this.el.play()
    if (p && typeof p.catch === 'function') p.catch((err: unknown) => console.warn('play failed', this.file, err))
    const t = this.ctx.currentTime
    this.lane.gain.cancelScheduledValues(t)
    this.lane.gain.setValueAtTime(0, t)
    this.lane.gain.linearRampToValueAtTime(1, t + Math.max(0.01, fade))
  }

  position(): number {
    const d = this.el.duration
    return d && isFinite(d) ? Math.max(0, Math.min(1, this.el.currentTime / d)) : 0
  }

  offset(): number {
    return this.el.currentTime || 0
  }

  stop(fade: number): void {
    if (!this.active) return
    this.active = false
    const tok = ++this.token
    laneRampTo(this.ctx, this.lane, 0, fade)
    setTimeout(
      () => {
        if (this.token === tok) this.el.pause()
      },
      (fade + 0.08) * 1000,
    )
  }

  duck(to: number, secs: number): void {
    laneRampTo(this.ctx, this.lane, to, secs)
  }

  setRate(r: number): void {
    try {
      this.el.playbackRate = r
    } catch {
      /* out of range for this browser */
    }
  }

  dispose(): void {
    this.active = false
    this.token++
    try {
      this.el.pause()
      this.el.removeAttribute('src')
      this.el.load()
    } catch {
      /* ignore */
    }
    this.lane.disconnect()
  }
}

// ---------------------------------------------------------------------------------------------
// Engine
// ---------------------------------------------------------------------------------------------

export default class Engine {
  private readonly ctx: AudioContext | null = null
  private readonly master: GainNode | null = null
  private readonly buffers = new Map<string, BufferEntry | null>() // file -> decoded entry, or null if it failed
  private readonly media = new Map<string, MediaPlayer>() // file -> element player, reused
  private readonly subs = new Set<Listener>()
  private readonly missing = new Set<string>()

  private bed: { spec: BedSpec; player: Player } | null = null
  private fore: { spec: ForeSpec; player: Player } | null = null
  private heldBed: BedMemo | null = null // bed to bring back after a fore in pause mode
  private resume: BedMemo | null = null // bed remembered by togglePause()
  private mode: Mode = 'duck'

  private rate = 1
  private rateTarget = 1
  private rateTimer: ReturnType<typeof setInterval> | null = null
  private taps: number[] = []
  private tapBpm: number | null = null

  private ready = false
  private progress = 0

  constructor() {
    if (typeof window === 'undefined') return // SSR / tests without a DOM: inert engine
    const AC =
      window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    this.ctx = new AC({ latencyHint: 'interactive' })
    this.master = this.ctx.createGain()
    this.master.gain.value = 0.9
    this.master.connect(this.ctx.destination)
  }

  // ---- lifecycle --------------------------------------------------------------------------

  /** Call on the first user gesture. Resumes the context and plays one silent sample so iOS Safari allows later playback. */
  async unlock(): Promise<void> {
    const ctx = this.ctx
    if (!ctx) return
    try {
      if (ctx.state !== 'running') await ctx.resume()
    } catch (err) {
      console.warn('AudioContext resume failed', err)
    }
    try {
      const src = ctx.createBufferSource()
      src.buffer = ctx.createBuffer(1, 1, ctx.sampleRate)
      src.connect(ctx.destination)
      src.onended = () => src.disconnect()
      src.start(0)
    } catch {
      /* ignore */
    }
  }

  /**
   * Fetch and decode buffers for loop/oneshot files. Tolerant of failures: a file that cannot be
   * fetched or decoded is recorded in `missing` and the rest continue. Files already decoded are
   * counted but not re-fetched; files that failed before are retried.
   */
  async preload(files: string[]): Promise<void> {
    const ctx = this.ctx
    const list = [...new Set(files)]
    this.progress = list.length ? 0 : 1
    this.emit()
    if (!ctx || !list.length) {
      this.progress = 1
      this.ready = true
      this.emit()
      return
    }
    const bytes = await Promise.all(
      list.map((f) =>
        this.buffers.get(f)
          ? Promise.resolve<ArrayBuffer | null>(null)
          : fetch(f)
              .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
              .catch((err: unknown) => {
                console.warn('fetch failed', f, err)
                return null
              }),
      ),
    )
    let done = 0
    for (let i = 0; i < list.length; i++) {
      const f = list[i]
      if (!this.buffers.get(f)) {
        try {
          const data = bytes[i]
          if (!data) throw new Error('no data')
          const buf = await new Promise<AudioBuffer>((ok, bad) => ctx.decodeAudioData(data, ok, bad))
          this.buffers.set(f, { buffer: buf, ...trimBounds(buf) })
          this.missing.delete(f)
        } catch (err) {
          console.warn('decode failed', f, err)
          this.buffers.set(f, null)
          this.missing.add(f)
        }
      }
      done++
      this.progress = done / list.length
      this.emit()
      await yieldToUI()
    }
    this.ready = true
    this.emit()
  }

  /** True when a decoded buffer is available for the file. */
  has(file: string): boolean {
    return !!this.buffers.get(file)
  }

  destroy(): void {
    this.stopRateTimer()
    this.clearFore(0.01)
    this.clearBed(0.01)
    this.heldBed = null
    this.resume = null
    for (const p of this.media.values()) p.dispose()
    this.media.clear()
    this.subs.clear()
    void this.ctx?.close().catch(() => undefined)
  }

  // ---- bed ------------------------------------------------------------------------------

  /** Start a bed. The same id again is a no-op, or stops the bed when `toggle` is set. */
  playBed(spec: BedSpec, opts: { toggle?: boolean; offset?: number } = {}): void {
    if (this.bed && this.bed.spec.id === spec.id) {
      if (opts.toggle) this.stopBed()
      return
    }
    this.startBed(spec, opts.offset ?? 0)
  }

  stopBed(): void {
    this.clearBed(0.5)
    this.heldBed = null
    this.emit()
  }

  private startBed(spec: BedSpec, offset: number): void {
    const player = this.makeBedPlayer(spec)
    if (!player) return
    const fade = this.bed ? ATTACK : 0.06
    this.clearBed(SWITCH)
    if (this.fore) this.clearFore(0.3) // a main must take over from a signal, never play on top of it
    this.heldBed = null
    this.resume = null
    player.start(fade, offset || 0)
    this.bed = { spec, player }
    this.emit()
  }

  private makeBedPlayer(spec: BedSpec): Player | null {
    if (!this.ctx || !this.master) return null
    if (spec.kind === 'loop') {
      const entry = this.buffers.get(spec.file)
      if (!entry) {
        this.markMissing(spec.file)
        return null
      }
      return new Loop(this.ctx, entry, this.master)
    }
    const p = this.getMedia(spec.file)
    p.setLoop(!!spec.loop)
    p.setRate(spec.rate ? this.rate : 1)
    p.onended = () => {
      if (this.bed && this.bed.player === p) {
        this.bed = null
        this.resume = null
        this.emit()
      }
    }
    return p
  }

  private clearBed(fade: number): void {
    if (!this.bed) return
    this.bed.player.stop(fade)
    this.bed = null
  }

  // ---- fore -----------------------------------------------------------------------------

  /** Start a fore. The same id again with `toggle` stops it and restores the bed. */
  playFore(spec: ForeSpec, opts: { toggle?: boolean } = {}): void {
    if (this.fore && this.fore.spec.id === spec.id && opts.toggle) {
      this.clearFore(0.2)
      this.afterFore()
      return
    }
    const player = this.makeForePlayer(spec)
    if (!player) return
    this.startFore(spec, player)
  }

  private makeForePlayer(spec: ForeSpec): Player | null {
    if (!this.ctx || !this.master) return null
    if (spec.kind === 'oneshot') {
      const entry = this.buffers.get(spec.file)
      if (!entry) {
        this.markMissing(spec.file)
        return null
      }
      return new OneShot(this.ctx, entry, this.master)
    }
    const p = this.getMedia(spec.file)
    p.setLoop(false)
    p.setRate(1)
    return p
  }

  private startFore(spec: ForeSpec, player: Player): void {
    this.clearFore(0.15)
    if (this.bed) {
      // Signals follow the duck / pause mode. Narration always pauses the bed: the recordings
      // carry their own music, and two beds at once would be mud.
      if (this.mode === 'duck' && !spec.pausesBed) this.bed.player.duck(DUCK, 0.12)
      else {
        this.heldBed = this.describe(this.bed)
        this.bed.player.stop(0.25)
        this.bed = null
      }
    }
    const fore = { spec, player }
    this.fore = fore
    player.onended = () => {
      if (this.fore === fore) {
        this.fore = null
        this.afterFore()
      }
    }
    player.start(0.02, 0)
    this.emit()
  }

  /** Bring the bed back once the fore is gone: un-duck it, or restart the held one where it was. */
  private afterFore(): void {
    if (this.bed) this.bed.player.duck(1, 0.6)
    else if (this.heldBed) {
      const d = this.heldBed
      this.heldBed = null
      this.startBed(d.spec, d.pos)
    }
    this.emit()
  }

  private clearFore(fade: number): void {
    if (!this.fore) return
    const f = this.fore
    this.fore = null
    f.player.onended = null
    f.player.stop(fade)
  }

  // ---- global ---------------------------------------------------------------------------

  stopAll(): void {
    this.clearFore(0.15)
    this.clearBed(0.5)
    this.heldBed = null
    this.emit()
  }

  /** Space bar / clicker: stop everything but remember the bed; the next call brings it back where it was. */
  togglePause(): void {
    if (this.bed || this.fore) {
      this.resume = this.describe(this.bed) ?? this.heldBed
      this.stopAll()
    } else if (this.resume) {
      const d = this.resume
      this.resume = null
      this.startBed(d.spec, d.pos)
    }
  }

  setMode(m: Mode): void {
    if (this.mode === m) return
    this.mode = m
    this.emit()
  }

  // ---- tempo ----------------------------------------------------------------------------

  /** Set the playback rate for rate-controlled media beds. With `smooth`, ease 25% of the gap every 50 ms. */
  setRate(r: number, smooth = false): void {
    r = Math.max(0.6, Math.min(1.5, r))
    this.rateTarget = r
    if (!smooth) {
      this.stopRateTimer()
      this.rate = r
      this.applyRate()
      return
    }
    if (this.rateTimer !== null) return // already easing; it will follow the new target
    this.rateTimer = setInterval(() => {
      const d = this.rateTarget - this.rate
      if (Math.abs(d) < 0.004) {
        this.rate = this.rateTarget
        this.stopRateTimer()
      } else this.rate += d * 0.25
      this.applyRate()
    }, 50)
  }

  private stopRateTimer(): void {
    if (this.rateTimer !== null) clearInterval(this.rateTimer)
    this.rateTimer = null
  }

  private applyRate(): void {
    if (this.bed && this.bed.spec.rate && this.bed.player instanceof MediaPlayer) this.bed.player.setRate(this.rate)
    this.emit()
  }

  /**
   * Record a tempo tap. With >= 3 taps the median interval gives the tapped BPM. When `trackBpm`
   * is given, the rate moves smoothly to whichever of x1 / x0.5 / x2 is closest to the current
   * rate (the teacher may tap the beat, its half or its double). A 2.2 s gap starts a new gesture.
   */
  tap(trackBpm?: number): void {
    const now = performance.now()
    if (this.taps.length && now - this.taps[this.taps.length - 1] > 2200) {
      this.taps.length = 0
      this.tapBpm = null
    }
    this.taps.push(now)
    if (this.taps.length > 8) this.taps.shift()
    if (this.taps.length >= 3) {
      const d: number[] = []
      for (let i = 1; i < this.taps.length; i++) d.push(this.taps[i] - this.taps[i - 1])
      d.sort((a, b) => a - b)
      const med = d[Math.floor(d.length / 2)]
      const tapped = 60000 / med
      this.tapBpm = tapped
      if (trackBpm && trackBpm > 0) {
        const cands = [tapped / trackBpm, tapped / trackBpm / 2, (tapped / trackBpm) * 2]
        const ratio = cands.reduce(
          (best, c) => (Math.abs(Math.log(c / this.rate)) < Math.abs(Math.log(best / this.rate)) ? c : best),
          cands[0],
        )
        this.setRate(ratio, true)
      }
    }
    this.emit()
  }

  // ---- read-only ------------------------------------------------------------------------

  /** 0..1 of the bed (loop phase / media progress), 0 if none. Poll this; it is not emitted. */
  position(): number {
    return this.bed ? this.bed.player.position() : 0
  }

  /** 0..1 of the fore, 0 if none. */
  forePosition(): number {
    return this.fore ? this.fore.player.position() : 0
  }

  getState(): EngineState {
    return {
      ready: this.ready,
      progress: this.progress,
      bedId: this.bed ? this.bed.spec.id : null,
      foreId: this.fore ? this.fore.spec.id : null,
      paused: this.resume !== null,
      rate: this.rate,
      mode: this.mode,
      tapBpm: this.tapBpm,
      tapCount: this.taps.length,
      missing: [...this.missing],
    }
  }

  /** Called on every state change (not on position ticks). Returns an unsubscribe function. */
  subscribe(fn: Listener): () => void {
    this.subs.add(fn)
    return () => {
      this.subs.delete(fn)
    }
  }

  // ---- internals ------------------------------------------------------------------------

  private emit(): void {
    if (!this.subs.size) return
    const s = this.getState()
    this.subs.forEach((fn) => fn(s))
  }

  private describe(bed: { spec: BedSpec; player: Player } | null): BedMemo | null {
    return bed ? { spec: bed.spec, pos: bed.player.offset() } : null
  }

  private markMissing(file: string): void {
    this.missing.add(file)
    this.emit()
  }

  private getMedia(file: string): MediaPlayer {
    let p = this.media.get(file)
    if (!p) {
      const created = new MediaPlayer(this.ctx!, file, this.master!)
      created.onerror = () => this.mediaFailed(created)
      this.media.set(file, created)
      p = created
    }
    return p
  }

  /** A media element failed: drop whatever it was playing, remember the file as missing, bring the bed back. */
  private mediaFailed(p: MediaPlayer): void {
    console.warn('media failed', p.file)
    this.missing.add(p.file)
    if (this.fore && this.fore.player === p) {
      this.fore = null
      this.afterFore()
    }
    if (this.bed && this.bed.player === p) {
      this.bed = null
      this.resume = null
    }
    this.emit()
  }
}
