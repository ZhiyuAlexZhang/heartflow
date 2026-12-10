// Checks that every audio file and picture the curriculum points at exists under public/.
// Run: node scripts/check-content.mjs   (also runs in CI before every deploy)
import { build } from 'esbuild'
import { existsSync, mkdtempSync, rmSync } from 'fs'
import { tmpdir } from 'os'
import path from 'path'
import { fileURLToPath, pathToFileURL } from 'url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dir = mkdtempSync(path.join(tmpdir(), 'hf-check-'))
const out = path.join(dir, 'maps.mjs')
await build({ entryPoints: [path.join(root, 'src/content/maps.ts')], bundle: true, format: 'esm', outfile: out, logLevel: 'silent' })
const { maps, themeCues } = await import(pathToFileURL(out).href)
rmSync(dir, { recursive: true, force: true })

const missing = []
const need = (theme, what, file) => { if (file && !existsSync(path.join(root, 'public', file))) missing.push(`${theme}: ${what} -> ${file}`) }
let audio = 0, pending = 0
for (const t of maps.all()) {
  need(t.id, 'cover', t.cover); need(t.id, 'lyrics', t.lyrics)
  for (const s of t.sheets ?? []) need(t.id, `sheet ${s.title}`, s.src)
  for (const p of t.pages) for (const h of p.hubs) { need(t.id, `art ${h.name}`, h.art); need(t.id, `card ${h.name}`, h.card) }
  for (const c of themeCues(t)) {
    if (c.file) { audio++; need(t.id, `audio ${c.name}`, c.file) } else pending++
    need(t.id, `art ${c.name}`, c.art); need(t.id, `card ${c.name}`, c.card)
  }
}
console.log(`${maps.all().length} themes, ${audio} audio cues, ${pending} still to record (待补)`)
if (missing.length) { console.error(`\n${missing.length} file(s) referenced but not found:\n  ` + missing.join('\n  ')); process.exit(1) }
console.log('every referenced file exists')
