# HeartFlow for Teachers v0.7: one blue, December materials, a shippable app

Status: built 2026-12-10. Supersedes the design section of v0.5 and adds to v0.6. The content model and class-mode behaviour from v0.6 are unchanged.

## 1. What changed

- **Design system rebuilt around one blue.** The rainbow of unit colors, the clouds and stars, the bouncing 开始 bubble and the display fonts are gone. The multi-color illustrated icons stay only in the main navigation. Living reference: `#/design`.
- **December materials are in.** Two new themes (感恩节农场, 秋末的舞曲), nine recordings for the autumn and Halloween themes (eight of them were 待补), the 中秋节 narration recordings, theme covers, and real up and down leaf pictures.
- **It ships.** Installable, works offline, deploys from GitHub on merge. See `docs/DEPLOY.md`.

## 2. Design system

The reference was the community Duolingo design-system file in Figma. What we took is its grammar, which is not Duolingo's alone: white surfaces, 2 px outlines, pressable things with a 4 px bottom edge, rounded bold type, a track of round nodes. What we did not take: the green, the owl and characters, the gamification (streaks, gems, hearts, leagues), and their icon artwork. HeartFlow's version differs on purpose in five ways.

**One hue.** Blue is the brand and the only color on anything interactive or playing. Themes and characters are not assigned colors; the color on screen comes from Xing's art. In class this has a job: the only solid blue thing on the stage is the music that is playing now.

| Token | Value | Use |
|---|---|---|
| blue-50 | `#EEF7FE` | selected fill, a character's core music |
| blue-100 | `#D9EEFD` | track rail |
| blue-200 | `#AEDBFA` | selected outline and edge |
| blue-300 | `#79C4F6` | focus ring |
| blue-500 | `#1899EE` | brand: primary buttons, now playing |
| blue-600 | `#1283D1` | the edge under blue buttons |
| blue-700 | `#0D6AAB` | blue text and icons on white (5.7:1) |
| gold | `#FFC83D` / `#E3A712` / `#6E4A00` | 重点 only |
| green, red | `#22A862`, `#E5484D` | done and ready; delete |
| ink | `#22313F`, `#56687A`, `#8D9CAB` | text, secondary, disabled |
| line | `#E2E8EE`, `#C8D2DC` | outlines; dashed outlines for 待补 |

Greys are cool, so they sit with the blue instead of next to it.

**Type.** Nunito for Latin and numerals, bundled with the app (no Google Fonts, so it loads offline and in China). Hanzi use the system face: 苹方 on iPad and Mac, 微软雅黑 on Windows. Headings 800, body 15 px / 500 / 1.6, class clock 28 px / 900 with tabular numerals. No tracked-out capitals, no display face.

**The logo and the app icon.** The logo is type only, on one line: HeartFlow heavy, "for Teachers" regular, brand blue. The app icon and favicon need a square drawing, so they use duration lines: one long, two beats, four short. It is the notation on Xing's cards (the orange lines under each character). `scripts/make-icons.py` redraws the PNGs.

**Icons.** Inside pages: one line set, one color, drawn in `src/design/Icon.tsx`. The main navigation is the exception: it keeps the full-color illustrated icons from v0.6 (`src/design/FlatColor.tsx`) with the v0.6 proportions (56 px rows, 36 px icons). The sidebar ground is cool grey (`#F4F7FA`), which separates navigation from the blue content and lets the white selected item read as raised. Alex's calls, Dec 10: the sidebar should not be a single tone, and its ground is grey rather than pale blue. No emoji in the interface.

**Pictures.** Xing's illustrations do the work characters do in the reference. Each theme has a cover cropped from the illustration on its lyric sheet (`import-art.py`, kind `cover`). Characters sit on white discs; the two painted ones (农民, 火鸡) fill their disc.

### Screens

- **课程 (home).** Each theme is a unit: cover, number in teaching order, title, what it teaches, 上课. Under it, a horizontal track: 主题歌, each character, 听辨. A level fits on about one and a half iPad screens instead of four or five. The theme taught last time gets the blue header and a 继续上课 card.
- **上课 (class).** Same mind map as v0.6. A cue has four states, in order of loudness: 待补 (dashed grey), idle (white), the character's core music (pale blue), playing (solid blue, with level bars). 重点 is a gold tag. The footer holds the theme tray, pause, and what is playing.
- **设置.** New 离线使用 section: install, download all music, clear downloads.

The v0.5 pages (我的教案, 素材库, the plan stage) pick up the new tokens and still work; they are not redesigned.

## 3. Materials imported

Converted with `scripts/import-audio.py` (-16 LUFS, 128 kbps AAC) and `scripts/import-art.py`. 38 new audio files; 141 playable cues in total.

| Theme | What came in |
|---|---|
| 秋天的故事 | 小松鼠扒土, 小松鼠盖土 (were 待补); 树叶落下来 弦乐版 (new, next to the original); 乐句活动单 |
| 三拍子的万圣节 | 骷髅歌声 (was 待补) |
| 万圣节魔法屋 | 巫婆歌声, 南瓜歌声, 南瓜走路, 尾声, and the full activity from 最终最终1111 (11 min). All five were 待补 |
| 五彩秋天 | real pictures for 4 and 8 leaves, up and down, cut from 树叶会飘向哪里; the phrase sheet |
| 中秋节 | five narration recordings as a new 旁白 tray; 月宫新节奏听辨 (Level 3) |
| 感恩节农场 (new, Level 2) | page ① 农场的一天: 农场主女儿, 秋风, 旋律音型. Page ② 农民和火鸡, laid out from Xing's hand-drawn map |
| 秋末的舞曲 (new, Level 3) | four centres: 秋风, 小狗, 小鸟, 雨点; song; guided full activity; three sheets |

Nothing in the app is 待补 any more except in 感恩节农场 (10 cues that are in Xing's sketch but not in the folder).

Level 4 太阳系之旅 was left alone, as the folder name asks.

## 4. Questions for Xing

感恩节农场:

- Page ① is my reading of the "Emma's Life on the Farm" sheet, not a 清单. Is it one page with Emma, 秋风 and 旋律音型, and is there a 第一部分 activity recording to go with 第二部分?
- Still to record, from the sketch: 嗨哟 (二分), 嗨哟哟哟 (全音符), 躲开玉米杆, 跨过南瓜地, 跳过围栏, Gobble, the vocal 农民火鸡引入歌曲. From the sheet: Emma 走, 秋风 二拍 and 四拍.
- 农民农活3拍 is used as 嗨哟哟. Right?
- Emma's picture is small in the source (about 190 px). A larger one would look better in class.

秋末的舞曲:

- The folder is inside Level 2 but named L3. It is on the Level 3 path. Right level?
- 小狗闻一闻, 看一看小狗, 雨点落在地上, 雨点落在手上 and 小鸟拍翅膀 play as short signals over the basic music. Should any of them loop instead?
- There is no large picture of the dog; it is cut from the 曲式结构 sheet.

Others:

- 中秋节 旁白: there are two takes of 飘 (飘1 and 第一层飘). Keep both, or which one?
- 万圣节魔法屋: is 最终最终1111 the full activity with voice? It is under 完整活动.
- Order of themes on each level's path (unchanged question from v0.6).

## 5. Where things are

```
src/styles/global.css        tokens and component classes
src/design/                  Button, Segmented, Mark, Icon, ... (Flat and Scene are thin adapters for v0.5 pages)
src/pages/Path.tsx           课程
src/pages/MapStage.tsx       上课
src/pages/DesignSystem.tsx   the living styleguide (#/design)
src/lib/offline.ts           audio cache, download, install state
src/content/themes/          one file per theme; thanksgiving-farm.ts and late-autumn-dance.ts are new
scripts/check-content.mjs    fails if a referenced audio file or picture is missing (runs in CI)
scripts/make-icons.py        app icons
docs/github-pages-deploy.yml the deploy workflow; copy it to .github/workflows/deploy.yml to switch it on
docs/DEPLOY.md               how to release, and what to decide before sharing the link
```
