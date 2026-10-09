import { useEffect, useState } from 'react'
import Engine, { type EngineState } from './engine'

// One engine per app. Pages subscribe to its state; position is polled where it is drawn.
let engine: Engine | null = null
export function getEngine(): Engine {
  if (!engine) engine = new Engine()
  return engine
}

export function useEngineState(): EngineState {
  const e = getEngine()
  const [state, setState] = useState<EngineState>(() => e.getState())
  useEffect(() => e.subscribe(setState), [e])
  return state
}

/** Unlock audio on the first user gesture anywhere (iOS Safari requirement). */
export function useAudioUnlock() {
  useEffect(() => {
    const e = getEngine()
    const once = () => { e.unlock(); window.removeEventListener('pointerdown', once); window.removeEventListener('keydown', once) }
    window.addEventListener('pointerdown', once); window.addEventListener('keydown', once)
    return () => { window.removeEventListener('pointerdown', once); window.removeEventListener('keydown', once) }
  }, [])
}

/** rAF-driven 0..1 progress of the current bed, for the thin progress line on tiles. */
export function useBedPosition(active: boolean) {
  const [pos, setPos] = useState(0)
  useEffect(() => {
    if (!active) { setPos(0); return }
    let raf = 0
    const e = getEngine()
    const tick = () => { setPos(e.position()); raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active])
  return pos
}
