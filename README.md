# HeartFlow Level 2 prototype

Teacher-side soundboard for the Mid-Autumn Festival lessons (嫦娥奔月 / 玉兔捣药), built to the "Level 2 · Mid-Autumn Festival" spec.

## Run it locally
Browsers block audio loading from `file://`, so serve the folder:

    cd prototype
    python3 -m http.server 8000

then open http://localhost:8000 on this Mac, or http://<this-mac's-ip>:8000 on an iPad on the same Wi-Fi.
The published copy on claude.ai works on any iPad without a server.

## Layout
- `index.html`  the whole app (data + engine + UI)
- `audio/`      MP3s converted from Xing's WAVs (160 kbps)
- `img/`        character art with backgrounds knocked out
- `_unused/`    earlier AAC conversions, safe to delete

## Replacing the placeholder side signals
The spec asks for 月亮/月震 and 流星 but there is no audio for them yet. `signal-yueguang.mp3` (月光闪耀) and `signal-yunzheyue.mp3` (云遮月) stand in. Drop the real files over those two names and nothing else needs to change.

## Adding a lesson
Edit the `LESSONS` array at the top of the script in `index.html`: each lesson is three `mains` (name, file, img or glyph, bars) plus an optional `story` list. Bars: `l` = 长, `m` = 一拍, `s` = 短.
