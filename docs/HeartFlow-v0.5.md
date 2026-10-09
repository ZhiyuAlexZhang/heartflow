# HeartFlow for Teachers v0.5: product, architecture, design system

Status: working draft, 2026-10-08. Follows the Oct 8 call with Xing and Chen; supersedes PRD v0.4 where they differ.

## 1. What changed in one paragraph

v0.4 described a soundboard with a prep checklist. The Oct 8 call reframed the product: the teacher's lesson plan (教案) is the spine, HeartFlow content is the set of ingredients, and class mode plays the plan. Teachers select by teaching objective (two / three / four, long / beat / short), not by theme name; theme names are for children. Teachers can add their own notes, links, instruments and blank sections, but never edit HeartFlow's bundled audio and art. Prep happens on a computer, class on an iPad.

Comparator: RCM Smart Start. Its moat is a licensed curriculum (250+ lesson plans, 1,000+ activities, 38-week year, 45-minute classes) plus teacher training and a provider network, not software. HeartFlow's equivalent is Xing's 60+ weeks of material and the Dalcroze, body-first method. The software's job is to deliver that well and stay out of the way in class.

## 2. The three layers

### Library (素材库), owned by HeartFlow, read-only for teachers
- Asset: audio / image / narration / video.
- Activity: the real teaching unit. One activity = music segments + visuals + narration + a teaching point + instrument variations. 玉兔捣药 is an activity; "一拍 walking" is what it teaches.
- Tags on every activity and track: teaching objective (`rhythm.meter.triple`, `rhythm.duration.long`, ...), theme, level, modality. The taxonomy follows the five HeartFlow elements (Rhythm, Pitch, Timbre, Expression, Structure); Rhythm is filled in first.
- Pitch is its own progressive sequence, not a theme.
- Movement Music Library: shared tracks with tap tempo; will take purpose-made music as it arrives.

### Lesson plan (教案), owned by the teacher
- Ordered sections with a time budget each. Default: 热身 / 主题 / 结束, 45 minutes total.
- Blocks inside a section: a library activity (with chosen segments, narration on/off, signals on/off), movement tracks, the theme song, a note, a Teaching Prompt (verbal / visual / physical), an external link, or a custom block for the teacher's own activity and materials.
- HeartFlow ships templates per theme. Copying a template makes an editable plan; nothing saves over a template.
- Build My Class is derived, not typed: objectives, materials and counts come from the blocks.

### Class mode (上课), the stage
- Shows only the current step of the plan. Music for the step as big tiles with the character art and the pulse notation; signals in a side column; story and narration in a drawer.
- Section progress strip and a class clock against the plan's budget.
- Reach: the movement library and a whiteboard as drawers, never as navigation away.
- Audio rules preserved from the prototype: crossfaded loops, 0.3 s outgoing / 0.12 s incoming switch, signals duck or pause the bed, narration always pauses, a new bed takes over from a signal, space bar / clicker pause with resume.

## 3. What ships first (pilot for Xing's own teachers)

1. Content pipeline: agree a folder convention with Xing (`theme/activity/asset` + `manifest.csv` with tags) and write the import script. Gating item.
2. Accounts + sync (plans follow the teacher from laptop to iPad). Supabase behind the existing `PlanRepo` / `ContentRepo` interfaces.
3. Plan editor and class player (built in v0.5, iterate with Xing).
4. Offline caching of the active plan's audio for unreliable classroom Wi-Fi (PWA service worker).
5. zh/en strings; content fields are already bilingual.

Later, deliberately: parent/student portal, scheduling and payments, school management, community features, richer whiteboard. These are Smart Start's business layer; not needed to put a working tool in a teacher's hands.

## 4. Stack

Web app as a PWA, one codebase for laptop and iPad, no App Store review.

- Vite + React 19 + TypeScript + Tailwind v4. Audio engine is a plain TS module (`src/audio/engine.ts`), ported from the prototype without behaviour changes.
- Hash routing so a static build runs from anywhere.
- `dnd-kit` for block ordering.
- Backend when needed: Supabase (auth, Postgres, RLS) for plans and content metadata; Cloudflare R2 for audio (no egress fees). Host the static app on Cloudflare Pages or Vercel.
- If China becomes a market, plan a mirror then; these hosts are slow or blocked there.

## 5. Design system

One brand color. White and grey do the rest. This is the grammar of the best consumer learning apps applied to a teacher tool, with our own values.

- Brand Sky `#0EA5E9` (hover `#0B8FCC`, pressed edge `#0A7FB8`, tint `#E0F2FE`, tint border `#A5DDF7`): the only color on interactive and "now playing" things.
- Green `#5BB318` / `#4C9A12`: next step and done, nothing else. Red `#EA4B4B`: destructive only. Yellow exists only as the note tint `#FFF8DB` with a `#F5C400` stripe. Warm panel `#FFF4E6` sits behind illustration.
- Greys: text `#4B4B4B`, secondary `#777777`, labels and disabled `#AFAFAF`, outlines and tracks `#E5E5E5`, input fill `#F7F7F7`.
- Type: headings 700 (32 / 22 / 19), body 15px 400 line-height 1.6, labels 13px 700 light grey, class clock 40px 800. Nunito first in the stack so Latin and numerals are rounded; hanzi fall through to 苹方 / 雅黑 / Noto Sans SC.
- Surfaces: cards white, 2px `#E5E5E5`, 16px radius, 24px padding, no shadow. Pressable cards and secondary buttons add a 4px bottom edge in the line color. Filled buttons are 50px tall with a 4px darker bottom shadow that collapses on press. One filled primary per screen.
- Chips are neutral (white, grey outline); a teaching-objective category shows as a 6px dot, never a fill. Progress bars are one color, 16px, with white gaps between sections.
- Layout: nav 256px with monochrome icons, center column 600px, right rail 368px, 48px gutters, section gaps 48px.
- Class mode: X, one bar, one 40px timer; big tiles with the active one tinted and the others dimmed; footer with 上一步, a round pause, 下一步, and a "…" tray for 律动音乐 / 白板 / 故事.
- Illustration: Xing's characters on white or the warm panel, never cropped, never on saturated color. No mascot.

Chinese UI writing: nav labels are 2–4 character nouns (我的教案 / 素材库 / 律动音乐) with no English caps tags; buttons are verb-first, at most 5 characters (开始上课, 新建教案, 加入教案, 下一步); 教案 is the word for a lesson plan; a space between Chinese and Latin or digits (45 分钟, Level 2, 89 BPM); full-width punctuation; page subtitles one line, at most 18 characters.

## 6. Narration file names

One MP3 per paragraph in `public/audio/narration/`, named `<activityId>-<nn>.mp3` in paragraph order: `change-01` ... `change-16`, `yutu-01` ... `yutu-15`, `wugang-01` ... `wugang-04`. The paragraph text for each id is in `src/content/midautumn.ts`.

## 7. Open questions for Xing

- Folder convention for the full year's material, and the fields in `manifest.csv` (theme, activity, segment name, meter, bars, bpm, objectives, materials).
- Pitch track: the first progression (sol–mi, major scale) and what an activity in that track looks like on stage.
- Which teachers pilot, and what hardware they teach on.
