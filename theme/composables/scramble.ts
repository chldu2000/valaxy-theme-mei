import { getCurrentScope, onScopeDispose, ref } from 'vue'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*+=<>/\\ΔΣλψΩ∂∞'

export interface ScrambleOptions {
  /** Total length of the transition in ms. */
  duration?: number
  /** Hold the current text for this long before scrambling. */
  delay?: number
  /** Swap instantly, e.g. for reduced motion. */
  instant?: boolean
}

/**
 * Text that morphs into a new string through random glyphs, revealing the
 * target roughly left to right. Client-only: transitions run on rAF, so call
 * `to()` from event handlers, not during SSR.
 */
export function useScrambleText(initial: string, { glyphs = GLYPHS, interval = 45 }: { glyphs?: string, interval?: number } = {}) {
  const pool = [...glyphs]
  const text = ref(initial)
  let raf = 0

  function cancel() {
    if (raf)
      cancelAnimationFrame(raf)
    raf = 0
  }

  function to(target: string, { duration = 520, delay = 0, instant = false }: ScrambleOptions = {}) {
    cancel()
    const from = text.value
    if (instant || from === target) {
      text.value = target
      return
    }

    const length = Math.max(from.length, target.length)
    // Each position resolves at its own moment; earlier positions tend to resolve first.
    const reveal = Array.from({ length }, (_, i) => 0.3 + 0.5 * (i / Math.max(1, length - 1)) + Math.random() * 0.2)
    const cache = Array.from({ length }, () => '')
    let start = 0
    let lastSwap = 0

    const tick = (now: number) => {
      start ||= now + delay
      const p = Math.max(0, Math.min(1, (now - start) / duration))
      const swap = now - lastSwap > interval
      if (swap)
        lastSwap = now

      let out = ''
      for (let i = 0; i < length; i++) {
        if (p >= reveal[i]) {
          out += target[i] ?? ''
        }
        else if (p < reveal[i] * 0.3) {
          out += from[i] ?? ''
        }
        else if ((from[i] ?? target[i]) === ' ') {
          out += ' '
        }
        else {
          if (swap || !cache[i])
            cache[i] = pool[Math.floor(Math.random() * pool.length)]
          out += cache[i]
        }
      }
      text.value = out

      raf = p < 1 ? requestAnimationFrame(tick) : 0
    }
    raf = requestAnimationFrame(tick)
  }

  if (getCurrentScope())
    onScopeDispose(cancel)

  return { text, to, cancel }
}
