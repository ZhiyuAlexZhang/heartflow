# HeartFlow audio engine: port spec

Port the engine below (vanilla JS, from prototype/index.html) to `src/audio/engine.ts`, framework-agnostic,
strict TypeScript, no DOM lookups ($(...), toast, render), no references to LESSONS/LIBRARY/THEME_SONG.
The engine deals in *files* (URLs) and opaque ids; the UI maps content to files.

## Public API (export default class Engine)

```ts
export type BedKind = 'loop' | 'media'
export interface BedSpec { id: string; file: string; kind: BedKind; loop?: boolean; rate?: boolean /* rate control applies */ }
export interface ForeSpec { id: string; file: string; kind: 'oneshot' | 'media'; pausesBed?: boolean /* narration: always pause */ }
export interface EngineState {
  ready: boolean; progress: number;           // preload progress 0..1
  bedId: string | null; foreId: string | null;
  paused: boolean;                            // true when togglePause() stopped things and can resume
  rate: number;                               // 0.6..1.5 playback rate for rate-controlled media beds
  mode: 'duck' | 'pause';                     // what a signal does to the bed
  tapBpm: number | null; tapCount: number;    // last tapped tempo reading, taps in current gesture
  missing: string[];                          // files that failed to load/decode
}
class Engine {
  constructor()
  unlock(): Promise<void>            // resume AudioContext + play a silent buffer (call on first user gesture, iOS)
  preload(files: string[]): Promise<void>  // decode buffers for loop/oneshot files; updates progress; tolerant of failures
  has(file: string): boolean         // decoded buffer available
  playBed(spec: BedSpec, opts?: { toggle?: boolean; offset?: number }): void   // same id + toggle -> stopBed()
  stopBed(): void
  playFore(spec: ForeSpec, opts?: { toggle?: boolean }): void   // same id + toggle -> stop it and restore bed
  stopAll(): void
  togglePause(): void               // space bar / clicker: stop everything but remember the bed; next call resumes where it was
  setMode(m: 'duck' | 'pause'): void
  setRate(r: number, smooth?: boolean): void
  tap(trackBpm?: number): void      // records a tap; with >=3 taps computes tapped bpm; if trackBpm given, sets rate to the
                                    // candidate (x1, x0.5, x2) closest to current rate, smoothly. Resets gesture after 2.2s gap.
  position(): number                // 0..1 of the bed (loop phase / media progress), 0 if none
  forePosition(): number            // 0..1 of the fore
  getState(): EngineState
  subscribe(fn: (s: EngineState) => void): () => void   // called on every state change (not on position ticks)
  destroy(): void
}
```

Behavioural rules to keep exactly (they come from the teacher's feedback):
- Starting a bed while another plays: outgoing fades over SWITCH=0.3s, incoming ramps over ATTACK=0.12s (0.06s if nothing was playing).
- Loop beds crossfade iterations over XF=0.35s and trim leading/trailing silence (SILENCE threshold) on decode.
- Starting a bed while a fore plays: the fore fades out (0.3s). A main must take over from a signal, never play on top.
- Starting a fore: in 'duck' mode the bed ducks to DUCK=0.18 over 0.12s and comes back to 1 over 0.6s after; in 'pause' mode, or when
  spec.pausesBed (narration), the bed stops (0.25s) and is restarted from its remembered offset after the fore ends.
- Media beds (theme song / library tracks): HTMLMediaElement through createMediaElementSource, one instance per file, reused,
  preservesPitch=true, playbackRate follows rate when spec.rate is true. Seek only if currentTime differs by > 0.75s.
- Media ended -> bed cleared and state emitted. Media error -> fore/bed cleared, file added to `missing`, state emitted.
- togglePause remembers {bed spec, offset} (or the held bed from pause mode) and restores on next call.
- setRate(smooth) eases toward target 25% every 50ms; clamp 0.6..1.5.
- tap(): median of up to 8 intervals, needs >= 3 taps, gesture resets after 2200ms silence.

Keep the implementation compact and well-commented in English. Export the constants. After writing, run `npx tsc -p tsconfig.app.json --noEmit`
from the project root and fix any errors (ignore errors from files you did not write). Do not create other files.

## Source to port
```js
  const XF = 0.35;        // loop crossfade seconds
  const SWITCH = 0.3;     // main-to-main switch: outgoing fade-out time
  const ATTACK = 0.12;    // incoming fade-in on a switch (short, so the first beat lands on time)
  const DUCK = 0.18;      // bed gain under a signal / narration
  const SILENCE = 0.006;  // trim threshold (about -44 dB)

  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = new AC({ latencyHint: 'interactive' });
  const master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
  const buffers = new Map();   // file -> { buffer, start, end } | null

  function trimBounds(buf) {
    const n = buf.length, chs = buf.numberOfChannels;
    const data = []; for (let c = 0; c < chs; c++) data.push(buf.getChannelData(c));
    let s = 0, e = n - 1; const STEP = 64;
    scanS: for (; s < n; s += STEP) for (let c = 0; c < chs; c++) if (data[c][s] > SILENCE || data[c][s] < -SILENCE) break scanS;
    scanE: for (; e > s; e -= STEP) for (let c = 0; c < chs; c++) if (data[c][e] > SILENCE || data[c][e] < -SILENCE) break scanE;
    s = Math.max(0, s - STEP); e = Math.min(n - 1, e + STEP);
    return { start: Math.max(0, s / buf.sampleRate - 0.005), end: Math.min(buf.duration, e / buf.sampleRate + 0.05) };
  }
  const yieldToUI = () => new Promise(r => setTimeout(r, 0));

  async function loadAll(onProgress) {
    const files = new Set();
    LESSONS.forEach(l => l.mains.forEach(m => files.add(m.file)));
    Object.values(SIGNAL_SETS).forEach(set => set.forEach(s => files.add(s.file)));
    const list = [...files]; let done = 0;
    const bytes = await Promise.all(list.map(f => fetch(f).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))).catch(err => { console.warn('fetch failed', f, err); return null; })));
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      try {
        if (!bytes[i]) throw new Error('no data');
        const buf = await new Promise((ok, bad) => ctx.decodeAudioData(bytes[i], ok, bad));
        buffers.set(f, { buffer: buf, ...trimBounds(buf) });
      } catch (err) { console.warn('decode failed', f, err); buffers.set(f, null); }
      done++; onProgress(done / list.length);
      await yieldToUI();
    }
  }

  const CURVE_N = 64;
  const fadeIn = new Float32Array(CURVE_N), fadeOut = new Float32Array(CURVE_N);
  for (let i = 0; i < CURVE_N; i++) { const t = i / (CURVE_N - 1); fadeIn[i] = Math.sin(t * Math.PI / 2); fadeOut[i] = Math.cos(t * Math.PI / 2); }

  // lane gain helpers (linear ramps only: setValueCurve on a lane would conflict with later duck() calls)
  function laneRampTo(g, to, secs) {
    const t = ctx.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(g.gain.value, t);
    g.gain.linearRampToValueAtTime(to, t + Math.max(0.01, secs));
  }

  // Loop: one decoded buffer, looped forever with crossfaded iterations (main music).
  class Loop {
    constructor(entry) {
      this.kind = 'loop'; this.entry = entry;
      this.lane = ctx.createGain(); this.lane.gain.value = 0; this.lane.connect(master);
      this.nodes = []; this.timer = null; this.nextTime = 0; this.startedAt = 0; this.phase0 = 0; this.dead = false;
      this.len = entry.end - entry.start;
    }
    scheduleOne(t, offset) {
      const src = ctx.createBufferSource(); src.buffer = this.entry.buffer;
      const g = ctx.createGain(); src.connect(g); g.connect(this.lane);
      const L = this.len - offset;
      if (offset > 0 || this.nodes.length === 0) g.gain.setValueAtTime(1, t);
      else { g.gain.setValueAtTime(0, t); g.gain.setValueCurveAtTime(fadeIn, t, XF); }
      g.gain.setValueAtTime(1, t + L - XF);
      g.gain.setValueCurveAtTime(fadeOut, t + L - XF, XF);
      src.start(t, this.entry.start + offset, L);
      src.stop(t + L + 0.02);
      src.onended = () => { src.disconnect(); g.disconnect(); this.nodes = this.nodes.filter(n => n !== src); };
      this.nodes.push(src);
      this.nextTime = t + L - XF;
    }
    start(fade, offset) {
      offset = Math.max(0, Math.min(offset || 0, this.len - XF - 0.5));
      const t = ctx.currentTime + 0.02;
      this.startedAt = t; this.phase0 = offset;
      this.scheduleOne(t, offset);
      this.lane.gain.cancelScheduledValues(t);
      this.lane.gain.setValueAtTime(0, t);
      this.lane.gain.linearRampToValueAtTime(1, t + Math.max(0.01, fade));
      this.timer = setInterval(() => this.tick(), 200);
    }
    tick() { if (this.dead) return; while (this.nextTime < ctx.currentTime + 1.0) this.scheduleOne(this.nextTime, 0); }
    position() { const P = this.len - XF; return ((ctx.currentTime - this.startedAt + this.phase0) % P) / P; }
    offset() { return this.position() * (this.len - XF); }
    stop(fade) {
      if (this.dead) return; this.dead = true;
      clearInterval(this.timer);
      laneRampTo(this.lane, 0, fade);
      const nodes = this.nodes, lane = this.lane;
      setTimeout(() => { nodes.forEach(n => { try { n.stop(); } catch (e) {} }); lane.disconnect(); }, (fade + 0.1) * 1000);
    }
    duck(to, secs) { laneRampTo(this.lane, to, secs); }
  }

  // OneShot: a decoded buffer played once (side signals).
  class OneShot {
    constructor(entry) {
      this.kind = 'oneshot'; this.entry = entry;
      this.lane = ctx.createGain(); this.lane.gain.value = 1; this.lane.connect(master);
      this.src = null; this.startAt = 0; this.endAt = 0; this.dead = false; this.onended = null;
    }
    start() {
      const t = ctx.currentTime + 0.02; const dur = this.entry.end - this.entry.start;
      const src = ctx.createBufferSource(); src.buffer = this.entry.buffer; src.connect(this.lane);
      src.start(t, this.entry.start, dur);
      this.src = src; this.startAt = t; this.endAt = t + dur;
      src.onended = () => { if (!this.dead) { this.dead = true; this.lane.disconnect(); if (this.onended) this.onended(); } };
    }
    position() { return Math.max(0, Math.min(1, (ctx.currentTime - this.startAt) / (this.endAt - this.startAt))); }
    stop(fade) {
      if (this.dead) return; this.dead = true;
      laneRampTo(this.lane, 0, fade);
      const src = this.src, lane = this.lane;
      setTimeout(() => { try { src.stop(); } catch (e) {} lane.disconnect(); }, (fade + 0.05) * 1000);
    }
    duck(to, secs) { laneRampTo(this.lane, to, secs); }
  }

  // MediaPlayer: an <audio> element through the graph. Used for the theme song, narration and the
  // movement library, because playbackRate with preservesPitch gives tempo changes without pitch changes
  // (decoded buffers would need a time-stretcher for that). One instance per file, reused.
  const mediaPlayers = new Map();
  class MediaPlayer {
    constructor(file, loop) {
      this.kind = 'media'; this.file = file;
      const el = new Audio(); el.src = file; el.preload = 'auto'; el.loop = !!loop;
      try { el.preservesPitch = true; el.mozPreservesPitch = true; el.webkitPreservesPitch = true; } catch (e) {}
      this.el = el;
      this.srcNode = ctx.createMediaElementSource(el);
      this.lane = ctx.createGain(); this.lane.gain.value = 0; this.srcNode.connect(this.lane); this.lane.connect(master);
      this.token = 0; this.active = false; this.onended = null;
      el.addEventListener('ended', () => { if (this.active) { this.active = false; if (this.onended) this.onended(); } });
      el.addEventListener('error', () => { if (this.active) { this.active = false; toast('这段音频播放失败：' + file); if (this.onended) this.onended(); } });
    }
    static get(file, loop) { let p = mediaPlayers.get(file); if (!p) { p = new MediaPlayer(file, loop); mediaPlayers.set(file, p); } return p; }
    start(fade, offset) {
      this.token++; this.active = true;
      // A paused element keeps its position, so only seek when the request is somewhere else.
      // (Some servers do not support Range requests; seeking then restarts from 0.)
      const want = offset || 0;
      if (Math.abs((this.el.currentTime || 0) - want) > 0.75) { try { this.el.currentTime = want; } catch (e) {} }
      const p = this.el.play(); if (p && p.catch) p.catch(err => { console.warn('play failed', this.file, err); });
      const t = ctx.currentTime;
      this.lane.gain.cancelScheduledValues(t); this.lane.gain.setValueAtTime(0, t);
      this.lane.gain.linearRampToValueAtTime(1, t + Math.max(0.01, fade));
    }
    position() { const d = this.el.duration; return (d && isFinite(d)) ? Math.max(0, Math.min(1, this.el.currentTime / d)) : 0; }
    offset() { return this.el.currentTime || 0; }
    stop(fade) {
      if (!this.active) return; this.active = false;
      const tok = ++this.token;
      laneRampTo(this.lane, 0, fade);
      setTimeout(() => { if (this.token === tok) this.el.pause(); }, (fade + 0.08) * 1000);
    }
    duck(to, secs) { laneRampTo(this.lane, to, secs); }
    setRate(r) { try { this.el.playbackRate = r; } catch (e) {} }
  }

  // ---------------------------------------------------------------------
  // Playback state. "bed" = the one continuous thing (main loop / theme song / library track),
  // "fore" = a short thing on top (side signal / narration). Starting a bed fades out a running fore,
  // starting a fore ducks or pauses the bed and brings it back afterwards.
  // ---------------------------------------------------------------------
  const state = {
    view: 'class',          // 'class' | 'library' | 'prep'
    lessonIdx: 0,
    tab: 'lesson',          // 'lesson' | 'library'
    bed: null,              // { type: 'main'|'theme'|'lib', player, idx }
    fore: null,             // { type: 'signal'|'narr', player, idx, id }
    mode: 'duck',           // 'duck' | 'pause'
    heldBed: null,          // bed descriptor to bring back after a fore in pause mode
    resume: null,           // bed descriptor remembered by the space bar pause
    rate: 1,
  };
  const currentLesson = () => LESSONS[state.lessonIdx];
  const currentSignals = () => SIGNAL_SETS[currentLesson().signals] || SIGNAL_SETS.l2;

  function describe(bed) { return bed ? { type: bed.type, idx: bed.idx, lesson: bed.lesson, pos: bed.player.offset ? bed.player.offset() : 0 } : null; }

  function clearBed(fade) {
    if (!state.bed) return;
    state.bed.player.stop(fade); state.bed = null;
  }
  function clearFore(fade) {
    if (!state.fore) return;
    const f = state.fore; state.fore = null;
    f.player.onended = null; f.player.stop(fade);
  }
  function startBed(desc, fromCue, offset) {
    // desc: { type, idx, lesson }
    let player, fade;
    if (desc.type === 'main') {
      const lesson = LESSONS[desc.lesson]; const m = lesson.mains[desc.idx]; const entry = buffers.get(m.file);
      if (!entry) { toast('这段音乐没有加载成功：' + m.name); return; }
      player = new Loop(entry); fade = state.bed ? ATTACK : 0.06;
    } else if (desc.type === 'theme') {
      player = MediaPlayer.get(THEME_SONG.file, false); fade = state.bed ? ATTACK : 0.06;
      player.onended = () => { if (state.bed && state.bed.player === player) { state.bed = null; state.resume = null; render(); } };
    } else if (desc.type === 'lib') {
      const item = LIBRARY[desc.idx];
      player = MediaPlayer.get(item.file, true); fade = state.bed ? ATTACK : 0.06;
      player.setRate(state.rate);
    }
    clearBed(SWITCH);
    if (state.fore) clearFore(0.3);          // Xing: a main must take over from a signal, not play on top of it
    state.heldBed = null; state.resume = null;
    player.start(fade, offset || 0);
    state.bed = { type: desc.type, idx: desc.idx, lesson: desc.lesson, player };
    render();
  }
  function stopBed() { clearBed(0.5); state.heldBed = null; render(); }

  function playMain(i, fromCue) {
    const lesson = currentLesson(); if (i < 0 || i >= lesson.mains.length) return;
    const same = state.bed && state.bed.type === 'main' && state.bed.lesson === state.lessonIdx && state.bed.idx === i;
    if (same && !fromCue) { stopBed(); return; }
    if (same) return;
    startBed({ type: 'main', idx: i, lesson: state.lessonIdx }, fromCue, 0);
  }
  function playTheme() {
    if (state.bed && state.bed.type === 'theme') { stopBed(); return; }
    startBed({ type: 'theme', idx: 0 }, false, 0);
  }
  function playLib(i) {
    if (state.bed && state.bed.type === 'lib' && state.bed.idx === i) { stopBed(); return; }
    startBed({ type: 'lib', idx: i }, false, 0);
  }

  function startFore(type, player, idx, id) {
    clearFore(0.15);
    if (state.bed) {
      // Signals follow the 减弱 / 暂停 toggle. Narration always pauses the bed: Xing's recordings
      // carry their own music, and two beds at once would be mud.
      if (state.mode === 'duck' && type !== 'narr') state.bed.player.duck(DUCK, 0.12);
      else { state.heldBed = describe(state.bed); state.bed.player.stop(0.25); state.bed = null; }
    }
    const fore = { type, player, idx, id };
    state.fore = fore;
    player.onended = () => { if (state.fore === fore) { state.fore = null; afterFore(); } };
    player.start(0.02, 0);
    render();
  }
  function afterFore() {
    if (state.bed) state.bed.player.duck(1, 0.6);
    else if (state.heldBed) { const d = state.heldBed; state.heldBed = null; startBed(d, true, d.pos); }
    render();
  }
  function playSignal(i) {
    const s = currentSignals()[i]; if (!s) return;
    const entry = buffers.get(s.file);
    if (!entry) { toast('这段信号没有加载成功：' + s.name); return; }
    startFore('signal', new OneShot(entry), i, s.id);
  }
  function playNarration(id) {
    if (state.fore && state.fore.type === 'narr' && state.fore.id === id) { clearFore(0.2); afterFore(); return; }
    const p = MediaPlayer.get(`audio/narration/${id}.mp3`, false);
    startFore('narr', p, -1, id);
  }
  function stopAll() {
    clearFore(0.15); clearBed(0.5); state.heldBed = null; render();
  }
  // Space bar / clicker: pause everything but remember the bed; next press brings it back where it was.
  function togglePause() {
    if (state.bed || state.fore) { state.resume = describe(state.bed) || state.heldBed; stopAll(); if (state.resume) toast('已暂停，再按一次继续'); }
    else if (state.resume) { const d = state.resume; state.resume = null; if (d.type === 'main' && d.lesson !== state.lessonIdx) selectLesson(d.lesson); startBed(d, true, d.pos); }
  }
  function stepMain(dir) {
    if (state.tab === 'library') {
      const on = activeLibrary(); if (!on.length) return;
      let k = state.bed && state.bed.type === 'lib' ? on.indexOf(state.bed.idx) : -1;
      k = (k + dir + on.length) % on.length; playLib(on[k]); return;
    }
    const n = currentLesson().mains.length;
    let i = (state.bed && state.bed.type === 'main' && state.bed.lesson === state.lessonIdx) ? state.bed.idx : (dir > 0 ? -1 : n);
    i = (i + dir + n) % n; playMain(i, true);
  }

  // Tempo (library only). The teacher taps the pulse; the track's playbackRate follows.
  const taps = [];
  function setRate(r, smooth) {
    r = Math.max(0.6, Math.min(1.5, r));
    state.rateTarget = r;
    if (!smooth) { state.rate = r; applyRate(); return; }
    if (!state.rateTimer) state.rateTimer = setInterval(() => {
      const d = state.rateTarget - state.rate;
      if (Math.abs(d) < 0.004) { state.rate = state.rateTarget; clearInterval(state.rateTimer); state.rateTimer = null; }
      else state.rate += d * 0.25;
      applyRate();
    }, 50);
  }
  function applyRate() {
    if (state.bed && state.bed.type === 'lib') state.bed.player.setRate(state.rate);
    $('rate').value = Math.round(state.rate * 100);
    $('ratePct').textContent = Math.round(state.rate * 100) + '%';
    const item = state.bed && state.bed.type === 'lib' ? LIBRARY[state.bed.idx] : null;
    $('bpmNow').textContent = item ? Math.round(item.bpm * state.rate) : '--';
    $('rateNote').textContent = Math.abs(state.rate - 1) < 0.005 ? '原速 · 不改变原始音乐文件' : (state.rate > 1 ? '快一点' : '慢一点') + ' · 只影响这一次课堂';
    if (item) render();
  }
  function tap() {
    const now = performance.now();
    if (taps.length && now - taps[taps.length - 1] > 2200) taps.length = 0;
    taps.push(now); if (taps.length > 8) taps.shift();
    const btn = $('tapBtn'); btn.classList.add('hit'); setTimeout(() => btn.classList.remove('hit'), 90);
    if (taps.length < 3) { $('tapHint').textContent = `再点 ${3 - taps.length} 下…`; return; }
    const d = []; for (let i = 1; i < taps.length; i++) d.push(taps[i] - taps[i - 1]);
    d.sort((a, b) => a - b); const med = d[Math.floor(d.length / 2)];
    const tapped = 60000 / med;
    const item = state.bed && state.bed.type === 'lib' ? LIBRARY[state.bed.idx] : null;
    if (!item) { $('tapHint').textContent = `${Math.round(tapped)} BPM · 先选一段音乐`; return; }
    // the pulse the teacher taps may be the beat, its half or its double: take the reading closest to the current speed
    const cands = [tapped / item.bpm, tapped / item.bpm / 2, tapped / item.bpm * 2];
    const ratio = cands.reduce((best, c) => Math.abs(Math.log(c / state.rate)) < Math.abs(Math.log(best / state.rate)) ? c : best, cands[0]);
    setRate(ratio, true);
    $('tapHint').textContent = `你点的是 ${Math.round(tapped)} BPM`;
  }

  // =====================================================================
  // PREP (备课) : what today's class screen shows
```
