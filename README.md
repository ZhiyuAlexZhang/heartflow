# HeartFlow for Teachers (v0.6)

The teacher-side HeartFlow product, in one web app that runs on a laptop and on an iPad.

v0.6 (branch `mind-map`) follows Xing's APP清单 docs: home is the curriculum path (Level 2 / Level 3, one unit band per theme), and class mode is a Musical Mind Map where the teacher plays any character's music in any order. See `docs/HeartFlow-v0.6.md`. The v0.5 lesson-plan editor and library are still here; Settings can show 我的教案 again.

## Run it

```bash
npm install          # once
npm run dev          # http://localhost:5173 (also reachable from an iPad on the same Wi-Fi via this Mac's IP)
npm run build        # production build in dist/
npm run preview      # serve dist/ on http://localhost:4173
```

Audio and art live in `public/audio` and `public/img` (copied from `prototype/`). Narration recordings go in `public/audio/narration/<id>.mp3`; see `docs/HeartFlow-v0.5.md` for the naming table. The app checks which exist at load and shows ▶ only for those.

Routes (hash-based so the build runs from any static folder):

| route | what |
|---|---|
| `#/` | 课程: the curriculum path, `?level=L2` or `L3` |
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
  content/     HeartFlow-owned content: types, objectives taxonomy, Mid-Autumn theme, movement tracks
  plans/       teacher-owned plans: types, localStorage repo, templates, Build-My-Class summary
  audio/       Web Audio engine (ported from the prototype) + React hooks
  design/      tokens are in styles/global.css; components (Button, Chip, Pulse, Sheet, ...) here
  pages/       Home, Library, ActivityDetail, Movement, PlanEditor, Stage, DesignSystem
docs/          PRD v0.5, engine port spec
scripts/       screenshots.mjs: visual check of every route
```

Stack: Vite, React 19, TypeScript, Tailwind v4, react-router (hash), dnd-kit. Design tokens live in `src/styles/global.css` (`@theme`), components in `src/design/`, and the living styleguide at `#/design`. No backend yet: plans persist in `localStorage`; `PlanRepo` and `ContentRepo` are the two interfaces to back with Supabase when accounts arrive.

## Keyboard / clicker in class mode

Space, B or `.` pause and resume (a Bluetooth presentation clicker sends these). ← → or Page Up / Page Down step through the current character's music. `[` `]` switch character (or page on single-character pages). Number keys pick a character. Esc closes a drawer. In the v0.5 plan stage, `[` `]` move between steps.

## Adding content (v0.6)

- Xing's materials: run `python3 scripts/import-audio.py` and `python3 scripts/import-art.py` from this folder. They read `../HeartFlow Music and Movement` and write `public/audio/<theme>/` and `public/img/<theme>/`.
- A new theme: add its files to both scripts, write `src/content/themes/<theme>.ts` (types in `src/content/map-types.ts`), and list it in `src/content/maps.ts` in teaching order.
- Visual check: `npm run build && npx vite preview --port 4173 &` then `node scripts/shots-map.mjs shots`.

## Adding content (v0.5 library)

- A new activity: add it to `src/content/midautumn.ts` (or a new theme file) and list its id in the theme. Tag it with objective codes from `src/content/objectives.ts`.
- A new movement track: `src/content/movement.ts`; set `bpm` to the pulse a teacher would tap.
- A new template plan: `src/plans/templates.ts`.
- Once Xing's organized folders arrive, the plan is a small import script that writes these files from a `manifest.csv`; the types in `src/content/types.ts` are the target shape.
