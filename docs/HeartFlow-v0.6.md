# HeartFlow for Teachers v0.6: curriculum path and mind-map class mode

Status: built 2026-10-25 on branch `mind-map`. Follows Xing's APP清单 docs for 秋天的故事, 三拍子的万圣节 and 五彩秋天, and her 万圣节魔法屋 mockup. Supersedes v0.5 where they differ.

## 1. What changed

Xing's new docs describe every class page as a Musical Mind Map. A page has a few characters. Each character is a centre, and its music sits around it. The teacher plays anything in any order. In her words: 不是固定 Lesson Steps.

v0.5 was built the other way. The home path and class mode both stepped through a lesson plan. v0.6 keeps the Duolingo look and moves the order to where it is real:

- **Home is the curriculum path.** One level at a time. Each theme is a unit band. Its nodes are the theme's characters in the order Xing introduces them, then a trophy node for 听辨.
- **Class mode is the mind map.** The characters of the page sit in a row of tabs. The chosen character is drawn in the centre with its music around it, joined by connector lines.
- **Theme-wide music lives in a footer tray.** 主题歌, 伴奏, 完整活动 and 听辨 open from every page. This answers Xing's question in the 五彩秋天 doc.
- **教案 steps back.** Xing's v1 scope is free switching, no teacher uploads, and music curated by her. The plan editor is still in the app. Settings can turn 我的教案 back on.

## 2. Content model

`src/content/map-types.ts` holds the model. `src/content/themes/*.ts` holds one file per theme.

- **ThemeMap:** one theme at one level, such as Level 2 · 秋天的故事.
- **Page:** most themes have one page. 五彩秋天 has three.
- **Hub:** a character. It has art, a color, an optional rhythm card, an optional centre cue (its song or core music) and the cues around it.
- **Cue:** one piece of music. `kind` says how it plays. `loop` loops until switched. `once` plays through with a progress bar. `shot` is a short signal that ducks or pauses the music. `key` marks 重点. A cue with no `file` shows as 待补.
- **Signals:** small signals shared by a page, such as 说出节奏密码来, 月震 and 流星.
- **Tray:** song, backing, full activities and assessment for the whole theme.

Cues point at files, so music can be reused across themes. 五彩秋天 page ② plays three leaf pieces from Level 2 秋天的故事 this way.

中秋节 runs on the same model. Its story and narration still come from the library activities through `storyId`.

## 3. Importing Xing's materials

Two scripts read the materials folder next to the app (`../HeartFlow Music and Movement`):

- `scripts/import-audio.py` converts each WAV to 128 kbps AAC, loudness-matched to -16 LUFS so switching cues never jumps in volume. The table at the top maps each source file to `public/audio/<theme>/<id>.m4a`. Converted files newer than their source are skipped.
- `scripts/import-art.py` cuts characters out of Xing's duration cards for the nodes, keeps each card as a rhythm visual, and resizes lyric and pattern sheets.

Adding a theme: add its files to both scripts, run them, then write `src/content/themes/<theme>.ts` and list it in `src/content/maps.ts`.

## 4. Questions for Xing

Missing audio, shown as 待补 in the app:

- 万圣节魔法屋: 巫婆歌声 + 音乐, 南瓜歌声 + 音乐, 南瓜走路 (重点), 完整音乐活动, 尾声.
- 三拍子的万圣节: 骷髅歌声音乐.
- 秋天的故事: 小松鼠扒土, 小松鼠把土盖上.

Choices to confirm:

- 秋天的故事: the two 落叶颤抖跳舞 full versions are in the 完整活动 tray, not around 秋叶, to keep the leaf page simple.
- 三拍子的万圣节: 主题歌部分 (39 s) is used as the theme song. 最终完整版伴奏 is under 伴奏 and 歌曲完整版本 加t is under 完整活动. The 僵尸音乐活动部分 file is left out, as her doc says.
- 万圣节魔法屋: 南瓜摇 uses 南瓜摇晃身体音乐 and 南瓜发光 uses 南瓜变成南瓜灯音乐.
- 五彩秋天: 小跑 uses 追逐打闹. The "up" leaf visuals are the "down" picture flipped until real images exist. 五彩秋天 太阳照 (the non-piano version) is not used yet.
- Which order the themes should take on the path for each level.
