# HeartFlow for Teachers (v0.5)

The teacher-side HeartFlow product: a content library, a lesson-plan (教案) editor, and a class-mode player, in one web app that runs on a laptop for prep and on an iPad for class.

This replaces `prototype/` as the codebase going forward. The old prototype still works and is untouched; keep it around until Xing has used this one.

## Run it

```bash
cd app
npm install          # once
npm run dev          # http://localhost:5173 (also reachable from an iPad on the same Wi-Fi via this Mac's IP)
npm run build        # production build in dist/
npm run preview      # serve dist/ on http://localhost:4173
```

Audio and art live in `public/audio` and `public/img` (copied from `prototype/`). Narration recordings go in `public/audio/narration/<id>.mp3`; see `docs/HeartFlow-v0.5.md` for the naming table. The app checks which exist at load and shows ▶ only for those.

Routes (hash-based so the build runs from any static folder):

| route | what |
|---|---|
| `#/` | 我的课: your plans plus HeartFlow templates |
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

Space, B or `.` pause and resume (a Bluetooth presentation clicker sends these). ← → or Page Up / Page Down step through the music of the current step. `[` `]` move between steps. Esc closes a drawer.

## Adding content

- A new activity: add it to `src/content/midautumn.ts` (or a new theme file) and list its id in the theme. Tag it with objective codes from `src/content/objectives.ts`.
- A new movement track: `src/content/movement.ts`; set `bpm` to the pulse a teacher would tap.
- A new template plan: `src/plans/templates.ts`.
- Once Xing's organized folders arrive, the plan is a small import script that writes these files from a `manifest.csv`; the types in `src/content/types.ts` are the target shape.
