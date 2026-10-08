# HeartFlow prototype (v0.3)

Teacher-side soundboard for the Mid-Autumn Festival theme (嫦娥奔月 / 玉兔捣药 / 吴刚伐桂), now with the theme song, per-paragraph narration buttons, a movement music library with tap tempo, and a prep / class mode split. Built against PRD v0.4 and Xing's Oct 2026 feedback.

## Run it locally
Browsers block audio loading from `file://`, so serve the folder:

    cd prototype
    python3 -m http.server 8000

then open http://localhost:8000 on this Mac, or http://<this-mac's-ip>:8000 on an iPad on the same Wi-Fi.
The published copy on claude.ai works on any iPad without a server.

## Layout
- `index.html`        the whole app (data + engine + UI)
- `audio/`            MP3s converted from Xing's WAVs (160 kbps; theme song 128 kbps)
- `audio/narration/`  Xing's narration recordings go here (see below). Folder does not exist yet.
- `img/`              character art with backgrounds knocked out
- `_unused/`          earlier AAC conversions, safe to delete

## What changed in v0.3
- 月震 / 流星 are the real files Xing uploaded (`signal-yuezhen.mp3`, `signal-liuxing.mp3`). The two Level 3 clips 云遮月 / 月光闪耀 are the signals for the Level 3 lessons.
- Theme song 《中秋节》 (`theme-zhongqiu.mp3`) has a permanent button in the side column, with lyrics in the drawer.
- Switching between main music no longer feels late: the old exponential fade-in kept the new track inaudible for ~0.4 s. Now the incoming track ramps up in 0.12 s while the outgoing one fades over 0.3 s. Leading silence in the files is trimmed on load, so new music files do not need a 1 s gap at the start.
- Starting a main (or theme / library track) while a signal or narration is playing fades the signal out, so nothing overlaps.
- Space bar (and B / . , which presentation clickers send) = pause / resume; resume continues from where it paused. → / ← and Page Down / Page Up step through the main music. 1-4, Q, W, T select directly. A Bluetooth PPT clicker paired with the iPad works as the remote Xing asked for.
- Narration: each paragraph in the 旁白 drawer has a ▶ button when a recording exists. Playing one ducks (or pauses) the main music like a signal and brings it back after.
- 吴刚伐桂 narration from Xing's doc, ordered 四拍子 → 三拍子 → 二拍子 → free switching.
- `新节奏` (L3, marked 试验): the 嫦娥 / 玉兔 新节奏 guided + pure versions, off by default in prep.
- Movement Music Library (律动音乐库 tab): tap tempo + speed slider, 60-150 %, pitch preserved (HTMLMediaElement.playbackRate with preservesPitch). Tempo only affects this session, never the files. All nine slots currently borrow theme tracks; see below.
- 备课 / 上课: prep mode is a checklist (theme song, lessons with order and narration on/off, library tracks). Class mode shows only what was ticked. Saved in localStorage on the iPad.

## Narration files (for Xing)
Drop MP3s (or M4A renamed to .mp3 will NOT work; use MP3) into `audio/narration/` with these names. The app checks which exist at load and shows ▶ only for those. One file per paragraph, no music needed in the file if 明子's bed is wanted under the voice; if the recording already has music, that is fine too, the main music ducks underneath.

| file | lesson | paragraph starts with |
|---|---|---|
| change-01.mp3 | 嫦娥奔月 | 嫦娥吃下了仙丹。过了一会儿… |
| change-02.mp3 | 嫦娥奔月 | 嫦娥轻轻地向上飘，慢慢飘上了天空… |
| change-03.mp3 | 嫦娥奔月 | 她越飘越高，越飘越远。渐渐地… |
| change-04.mp3 | 嫦娥奔月 | 越来越近，越来越近……终于… |
| change-05.mp3 | 嫦娥奔月 | 嫦娥站稳了脚，看看四周… |
| change-06.mp3 | 嫦娥奔月 | 她一步一步走到宫殿前… |
| change-07.mp3 | 嫦娥奔月 | 嫦娥这里走走，那里看看… |
| change-08.mp3 | 嫦娥奔月 | 她来到窗前，向很远很远的地方望去… |
| change-09.mp3 | 嫦娥奔月 | 嫦娥很快发现，在月宫里有一件特别奇妙… |
| change-10.mp3 | 嫦娥奔月 | 听听音乐，嫦娥现在是在走，还是飘… |
| change-11.mp3 | 嫦娥奔月 | 日子一天天过去。月宫虽然很美… |
| change-12.mp3 | 嫦娥奔月 | 跳完一支舞，嫦娥开心极了… |
| change-13.mp3 | 嫦娥奔月 | 月亮越来越亮，嫦娥看着自己的影子… |
| change-14.mp3 | 嫦娥奔月 | 从这以后，嫦娥慢慢习惯了月宫里的生活… |
| change-15.mp3 | 嫦娥奔月 | 仔细听听音乐，这时候，嫦娥在干什么… |
| change-16.mp3 | 嫦娥奔月 | 最后，音乐慢慢安静下来… |
| yutu-01.mp3 | 玉兔捣药 | 嫦娥一个人住在月宫里… |
| yutu-02.mp3 | 玉兔捣药 | 玉兔第一次来到月亮… |
| yutu-03.mp3 | 玉兔捣药 | 玉兔东看看、西看看… |
| yutu-04.mp3 | 玉兔捣药 | 原来，这就是嫦娥住的月宫！… |
| yutu-05.mp3 | 玉兔捣药 | 玉兔看了半天，终于忍不住了… |
| yutu-06.mp3 | 玉兔捣药 | 玉兔跳过月宫的大门… |
| yutu-07.mp3 | 玉兔捣药 | 它越跳越开心… |
| yutu-08.mp3 | 玉兔捣药 | 玉兔跳到了那个奇怪的影子旁边… |
| yutu-09.mp3 | 玉兔捣药 | 玉兔越捣越有劲… |
| yutu-10.mp3 | 玉兔捣药 | 这一次，玉兔认真地把药捣呀… |
| yutu-11.mp3 | 玉兔捣药 | 从这以后，玉兔也在月宫里住了下来… |
| yutu-12.mp3 | 玉兔捣药 | 可是现在，玉兔到底在做什么呢… |
| yutu-13.mp3 | 玉兔捣药 | 有时候，它正看得入神，咻！… |
| yutu-14.mp3 | 玉兔捣药 | 还有时候，它正在跳、正在看… |
| yutu-15.mp3 | 玉兔捣药 | 一天的工作终于结束了… |
| wugang-01.mp3 | 吴刚伐桂 | 月宫里长着一棵神奇的桂花树… |
| wugang-02.mp3 | 吴刚伐桂 | 砍了一会儿，吴刚停下来一看… |
| wugang-03.mp3 | 吴刚伐桂 | 吴刚砍呀砍，心想… |
| wugang-04.mp3 | 吴刚伐桂 | 可是等吴刚停下来… |

If Xing sends one long recording per lesson instead, split it on the paragraph breaks (ffmpeg `-ss`/`-to`) and name the pieces as above.

## Movement Music Library (for 明子)
Each library entry is `{ slot, meter, bars, bpm, file }` in the `LIBRARY` array. `bpm` is the pulse a teacher taps while watching the children (half-note feel for sustained, quarter for walking, eighths for running); the tap-tempo code compares the tapped pulse with this number, so it must be right for each file. When 明子's basic movement music arrives, convert to MP3, drop into `audio/`, and point the slot's `file` at it, set `bpm`, and delete the `borrowed` field. Loop points: the library plays files with `<audio loop>`, so a file that ends on a bar line loops cleanly; main music (decoded buffers) is crossfaded and trimmed automatically.

Measured tempos of the current files (librosa): everything Xing wrote sits on a ~89 BPM quarter-note pulse; 飘 / 看 feel at ~44.5.

## Adding a lesson
Edit `LESSONS` in `index.html`: `mains` (name, file, img or glyph, bars; any count, the grid adapts), `signals` ('l2' or 'l3'), and `story`. Story entries: `['h', heading]`, `['p', paragraph]` (gets the next narration id automatically), `['note', text]`, `['cue', mainId, label]`, `['sig', signalIndex, label]`. Bars: `l` = 长, `m` = 一拍, `s` = 短.

## Still missing
明子's basic movement music; Xing's narration recordings; 新节奏 time values; per-lesson Materials / Goals; Teaching Prompt text; Solfège & Pitch.
