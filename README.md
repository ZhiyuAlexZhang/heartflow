# HeartFlow for Teachers (v0.7)

The teacher-side HeartFlow product: one web app that installs on an iPad or a laptop, works offline, and plays Xing's curriculum in class.

- Home is the curriculum (Level 2 / Level 3, one table row per theme). Class mode is a Musical Mind Map: the teacher plays any character's music in any order. See `docs/HeartFlow-v0.6.md`.
- v0.7 rebuilt the design system around one blue, imported the December materials (感恩节农场, 秋末的舞曲 and the 补充内容), and made the app installable and deployable. See `docs/HeartFlow-v0.7.md`.
- Releasing is a merge into `main`. See `docs/DEPLOY.md`.

The v0.5 lesson-plan editor and library are still here; Settings can show 我的教案 again.

## Run it

```bash
npm install          # once
npm run dev          # http://localhost:5173 (also reachable from an iPad on the same Wi-Fi via this Mac's IP)
npm run build        # production build in dist/
npm run preview      # serve dist/ on http://localhost:4173 (the service worker only runs here and in production, not in dev)
npm run check        # every audio file and picture the curriculum points at exists
```

Audio and art live in `public/audio` and `public/img`. They are generated from Xing's materials folder by the two import scripts below; do not edit them by hand.

Routes (hash-based so the build runs from any static folder):

| route | what |
|---|---|
| `#/` | 课程: the curriculum table, `?level=L2` or `L3` |
| `#/t/:themeId` | 上课: the mind map for a theme, `?page=&hub=&tray=` |
| `#/plans` | 我的教案: plans plus templates (v0.5) |
| `#/plans/:id` | 教案 editor |
| `#/class/:id` | 上课: the stage |
| `#/library` | activities by teaching objective |
| `#/library/:id` | one activity: segments, signals, story, narration, teaching point, variations |
| `#/library/movement` | 律动音乐库 with tap tempo |
| `#/design` | the living design system |

## Layout

```
src/
  content/     HeartFlow-owned content: the mind-map model, one file per theme, the v0.5 library
  plans/       teacher-owned plans (v0.5): types, localStorage repo, templates
  audio/       Web Audio engine + React hooks
  design/      components (Button, Segmented, Icon, Mark, Sheet, ...); tokens are in styles/global.css
  lib/         offline.ts: audio cache, downloads, install state
  pages/       Path (课程), MapStage (上课), Movement, Settings, DesignSystem, and the v0.5 pages
docs/          v0.5 / v0.6 / v0.7 notes, DEPLOY.md, the GitHub Pages workflow (github-pages-deploy.yml), engine port spec
scripts/       import-audio.py, import-art.py, make-icons.py, check-content.mjs, screenshot scripts
```

Stack: Vite, React 19, TypeScript, Tailwind v4, react-router (hash), dnd-kit, vite-plugin-pwa. Design tokens live in `src/styles/global.css` (`@theme`), components in `src/design/`, and the living styleguide at `#/design`. No backend yet: settings and plans persist in `localStorage`; `PlanRepo` and `ContentRepo` are the two interfaces to back with Supabase when accounts arrive.

## Keyboard / clicker in class mode

Space, B or `.` pause and resume (a Bluetooth presentation clicker sends these). ← → or Page Up / Page Down step through the current character's music. `[` `]` switch character (or page on single-character pages). Number keys pick a character. Esc closes a drawer. In the v0.5 plan stage, `[` `]` move between steps.

## Adding content

- Xing's materials: run `python3 scripts/import-audio.py` and `python3 scripts/import-art.py` from this folder. They read `../HeartFlow Music and Movement` and write `public/audio/<theme>/` and `public/img/<theme>/`.
- A new theme: add its files to both scripts, write `src/content/themes/<theme>.ts` (types in `src/content/map-types.ts`), and list it in `src/content/maps.ts` in teaching order. Give it a `cover` (kind `cover` in `import-art.py`: a box on the lyric sheet's illustration).
- A recording that was 待补: add the file to `import-audio.py`, run it, and add `file` and `secs` to the cue. `npm run check` tells you if a name is wrong.
- Visual check: `npm run build && npx vite preview --port 4173 &` then `node scripts/shots-map.mjs shots`.

## Adding content (v0.5 library)

- A new activity: add it to `src/content/midautumn.ts` (or a new theme file) and list its id in the theme. Tag it with objective codes from `src/content/objectives.ts`.
- A new movement track: `src/content/movement.ts`; set `bpm` to the pulse a teacher would tap.
- A new template plan: `src/plans/templates.ts`.
- Once Xing's organized folders arrive, the plan is a small import script that writes these files from a `manifest.csv`; the types in `src/content/types.ts` are the target shape.
