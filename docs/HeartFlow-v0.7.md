# HeartFlow for Teachers v0.7: one blue, December materials, a shippable app

Status: built 2026-12-10, and revised the same day after Alex reviewed it in the browser (the home page, the sidebar, the greys and the blue; see section 2). Supersedes the design section of v0.5 and adds to v0.6. The content model and class-mode behaviour from v0.6 are unchanged.

## 1. What changed

- **Design system rebuilt around one blue.** The rainbow of unit colors, the clouds and stars, the bouncing 开始 bubble and the display fonts are gone. The multi-color illustrated icons stay only in the main navigation. Living reference: `#/design`.
- **The home page is one aligned table.** One row per theme, with fixed columns. It replaced the path of nodes from v0.6 and the unit cards from the first v0.7 build.
- **December materials are in.** Two new themes (感恩节农场, 秋末的舞曲), nine recordings for the autumn and Halloween themes (eight of them were 待补), the 中秋节 narration recordings, theme covers, and real up and down leaf pictures.
- **It ships.** Installable, works offline, deploys from GitHub on merge. See `docs/DEPLOY.md`.

## 2. Design system

There were two references: the community Duolingo design-system file in Figma, and Duolingo for Schools, the teacher dashboard (its public page measured in the browser, its signed-in dashboard seen in one screenshot). What we took is the grammar, which is not Duolingo's alone: white surfaces, 2 px outlines, pressable things with a 4 px bottom edge, rounded bold type, a grey sidebar next to a white page, and a table with aligned columns. What we did not take: the green, the owl and characters, the gamification (streaks, gems, hearts, leagues), their icon artwork, and their typeface. HeartFlow's version differs on purpose in five ways.

**One hue.** Blue is the brand and the only color on anything interactive or playing. Themes and characters are not assigned colors; the color on screen comes from Xing's art. In class this has a job: the only solid blue thing on the stage is the music that is playing now.

| Token | Value | Use |
|---|---|---|
| blue-50 | `#EDF8FE` | selected fill, a character's core music, the ground behind a cover |
| blue-100 | `#D6F0FD` | the highlight behind selected text |
| blue-200 | `#A6DEFB` | selected outline and edge |
| blue-300 | `#6FCBF8` | focus ring, a character's ring under the pointer |
| blue-500 | `#1CB0F6` | brand: primary buttons, now playing |
| blue-600 | `#1899D6` | the edge under blue buttons |
| blue-700 | `#0E73A8` | blue text and icons on white (5.2:1) |
| gold | `#FFC83D` / `#E3A712` / `#6E4A00` | 重点 only |
| green, red | `#22A862`, `#E5484D` | done and ready; delete |
| ink | `#3C3C3C`, `#6B6B6B`, `#A3A3A3` | text, secondary, disabled |
| line | `#E5E5E5`, `#CFCFCF` | outlines; dashed outlines for 待补 |
| paper-2 | `#F7F7F7` | the sidebar, a row under the pointer |

Greys are neutral. In the first v0.7 build they were cool, tinted toward the blue, and the page read as blue all over. With neutral greys the page is white and grey, and blue marks only what can be pressed or is playing.

The blue was lightened on Dec 10 from `#1899EE` to `#1CB0F6`. It is brighter and closer to the reference. The cost: white text on a blue button is 2.4:1 at the new value (it was 3.1:1), which is below the 4.5:1 that small text needs. Button labels are extra bold (15 px at the default size, 13 px at the small size), which softens this but does not fix it. Blue text on white uses blue-700, which passes. Alex accepted the lighter blue for now, so the app icon, the favicon and the manifest `theme_color` use it too. If it changes again, change `--color-blue-500` in `global.css`, `BLUE` in `scripts/make-icons.py` (then run it), `public/icons/favicon.svg` and `theme_color` in `vite.config.ts`.

**Type.** Nunito for Latin and numerals, bundled with the app (no Google Fonts, so it loads offline and in China). Hanzi use the system face: 苹方 on iPad and Mac, 微软雅黑 on Windows. Headings 800, body 15 px / 500 / 1.6, class clock 28 px / 900 with tabular numerals. No tracked-out capitals, no display face.

**The logo and the app icon.** The logo is type only, on one line: HeartFlow heavy, "for Teachers" regular, brand blue. The app icon and favicon need a square drawing, so they use duration lines: one long, two beats, four short. It is the notation on Xing's cards (the orange lines under each character). `scripts/make-icons.py` redraws the PNGs.

**Icons.** Inside pages: one line set, one color, drawn in `src/design/Icon.tsx`. The main navigation is the exception: it keeps the full-color illustrated icons from v0.6 (`src/design/FlatColor.tsx`) with the v0.6 proportions (56 px rows, 36 px icons). The sidebar ground is neutral grey (`#F7F7F7`), which separates navigation from the white page and lets the white selected item read as raised. Alex's calls, Dec 10: the sidebar should not be a single tone, and its ground is grey rather than pale blue. No emoji in the interface.

**Pictures.** Xing's illustrations do the work characters do in the reference. Each theme has a cover cropped from the illustration on its lyric sheet (`import-art.py`, kind `cover`). Characters sit in white circles; the two painted ones (农民, 火鸡) fill their circle.

### Screens

- **课程 (home).** One table per level, chosen with underlined tabs (Level 2, Level 3). Each theme is a row with two fixed columns, so everything lines up down the page:
  - **主题:** the cover (72 x 54), the title, and one line saying what it teaches.
  - **角色:** one 48 px circle per character with its name under it, in fixed 64 px cells, left-aligned. On a theme whose pages have one character each, the circles stand for the pages and use a short label (`short` on the page, at most five characters).
  - **What a click does:** anywhere on a row opens the theme in class. A circle opens that character directly. The row turns light grey under the pointer; over a circle, only that circle's ring turns blue. There is no button and no arrow in a row.
  - **Only characters get circles.** 主题歌 and 听辨 are not characters; they stay in the tray at the bottom of the class page.
  - **The theme taught last time** says 上次上到这里 in blue at the start of its second line.
  - **Start card:** 开始上课 or 继续上课 for the theme to teach next. On screens 1280 px and wider it sits in a rail on the right, above the list of 待补 music. Below that it is a card above the table, and the 待补 list is hidden (it is a note for whoever prepares the materials, not for class).
  - **No scrolling** on a laptop or an iPad in either orientation when a level has four themes (measured from 1024 x 768 to 1728 x 1000). On a phone the page scrolls.

  How it got here, all on Dec 10: the first v0.7 build drew each theme as a card with a blue header and a track of discs. Alex found it less clean than the reference because nothing lined up from one card to the next, so it became a table. He then found the microphone and headphone discs for 主题歌 and 听辨 odd, so circles became characters only. The rows were then made taller to show the art, and the arrow at the end of each row was removed because it was confusing. Alex's call: only the home page changes; the class page and the other pages stay as they were.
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
src/design/                  Button, Segmented, Tabs, Mark, Icon, ... (Flat and Scene are thin adapters for v0.5 pages)
src/pages/Path.tsx           课程 (the table; its classes are .tbl, .tbl-row, .dots, .dot, .thumb in global.css)
src/pages/MapStage.tsx       上课
src/pages/DesignSystem.tsx   the living styleguide (#/design)
src/lib/offline.ts           audio cache, download, install state
src/content/themes/          one file per theme; thanksgiving-farm.ts and late-autumn-dance.ts are new
scripts/check-content.mjs    fails if a referenced audio file or picture is missing (runs in CI)
scripts/make-icons.py        app icons
docs/github-pages-deploy.yml the deploy workflow; copy it to .github/workflows/deploy.yml to switch it on
docs/DEPLOY.md               how to release, and what to decide before sharing the link
```
