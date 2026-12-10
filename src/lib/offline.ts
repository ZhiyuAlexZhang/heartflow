import { useEffect, useState } from 'react'
import { maps, themeCues, type ThemeMap } from '@/content/maps'
import { content } from '@/content'

// Offline support. The service worker (see vite.config.ts) precaches the app itself: code, fonts and
// pictures. Audio is bigger, so it is cached on demand: anything the teacher has played once stays on
// the device, and "下载到这台设备" fetches the rest ahead of class. Both write to the same cache, which
// the service worker reads first and which survives app updates.
export const AUDIO_CACHE = 'hf-audio-v1'
export const APP_VERSION = __APP_VERSION__

const abs = (f: string) => new URL(f, document.baseURI).href
export const canStore = () => typeof caches !== 'undefined' && 'serviceWorker' in navigator

export const themeFiles = (t: ThemeMap) => [...new Set(themeCues(t).map(c => c.file).filter((f): f is string => !!f))]
export const allAudioFiles = () => [...new Set([...maps.all().flatMap(themeFiles), ...content.tracks().map(t => t.file)])]

export async function countStored(files: string[]) {
  if (!canStore()) return 0
  const cache = await caches.open(AUDIO_CACHE)
  const hits = await Promise.all(files.map(f => cache.match(abs(f), { ignoreSearch: true })))
  return hits.filter(Boolean).length
}

/** Fetch files into the audio cache, four at a time. Files already stored are skipped. */
export async function store(files: string[], onProgress: (done: number, total: number) => void, signal?: AbortSignal) {
  const cache = await caches.open(AUDIO_CACHE)
  let done = 0
  const failed: string[] = []
  const queue = [...files]
  const worker = async () => {
    for (let f = queue.shift(); f; f = queue.shift()) {
      if (signal?.aborted) return
      try {
        const url = abs(f)
        if (!(await cache.match(url, { ignoreSearch: true }))) {
          const res = await fetch(url, { signal })
          if (res.status !== 200) throw new Error(String(res.status))
          await cache.put(url, res)
        }
      } catch { if (!signal?.aborted) failed.push(f) }
      onProgress(++done, files.length)
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker))
  return failed
}

export const clearStored = () => (canStore() ? caches.delete(AUDIO_CACHE) : Promise.resolve(false))

/** Ask the browser not to evict our audio when the device runs low on space. */
export const persist = () => navigator.storage?.persist?.().catch(() => false) ?? Promise.resolve(false)

export function useOnline() {
  const [on, setOn] = useState(() => navigator.onLine)
  useEffect(() => {
    const up = () => setOn(true), down = () => setOn(false)
    window.addEventListener('online', up); window.addEventListener('offline', down)
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down) }
  }, [])
  return on
}

/** How many of these files are on the device. Recounts when `bump` changes. */
export function useStored(files: string[], bump = 0) {
  const [n, setN] = useState<number | null>(null)
  const key = files.length + ':' + (files[0] ?? '')
  useEffect(() => { let live = true; countStored(files).then(c => { if (live) setN(c) }); return () => { live = false } }, [key, bump]) // eslint-disable-line react-hooks/exhaustive-deps
  return n
}

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }
let deferred: InstallEvent | null = null
const listeners = new Set<() => void>()
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e as InstallEvent; listeners.forEach(l => l()) })
  window.addEventListener('appinstalled', () => { deferred = null; listeners.forEach(l => l()) })
}

/** Install state: already running as an app, installable with one tap (Chrome, Edge), or by hand (iPad Safari). */
export function useInstall() {
  const [, tick] = useState(0)
  useEffect(() => { const l = () => tick(n => n + 1); listeners.add(l); return () => { listeners.delete(l) } }, [])
  const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  return {
    standalone,
    ios,
    canPrompt: !!deferred,
    prompt: async () => { if (!deferred) return false; await deferred.prompt(); const { outcome } = await deferred.userChoice; deferred = null; listeners.forEach(l => l()); return outcome === 'accepted' },
  }
}
