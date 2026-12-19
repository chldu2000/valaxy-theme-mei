/**
 * Motion opens the spectral split: scrolling and pointer movement push a
 * vector that springs back to rest once the motion stops. It is written to
 * the root as `--mei-motion-x` / `--mei-motion-y` (units of `spread`, read by
 * `.mei-spectral` layers) and kept in `motion` for canvas drawings.
 * Browser only; does nothing under reduced motion.
 */

/** Largest split motion can add, in units of `spread`. */
const LIMIT = 1.6
/** Scroll pixels → split. */
const SCROLL_GAIN = 0.025
/** Pointer pixels → split. */
const POINTER_GAIN = 0.006

export const motion = { x: 0, y: 0 }

const listeners = new Set<() => void>()
const target = { x: 0, y: 0 }
const velocity = { x: 0, y: 0 }
let raf = 0
let bound = false

/** Call `fn` on every frame while the split is moving; returns an unsubscribe. */
export function onMotion(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

function write(x: number, y: number) {
  const style = document.documentElement.style
  style.setProperty('--mei-motion-x', x.toFixed(3))
  style.setProperty('--mei-motion-y', y.toFixed(3))
}

function step() {
  raf = 0
  // A damped spring follows the target, and the target decays to rest.
  velocity.x = velocity.x * 0.7 + (target.x - motion.x) * 0.2
  velocity.y = velocity.y * 0.7 + (target.y - motion.y) * 0.2
  motion.x += velocity.x
  motion.y += velocity.y
  target.x *= 0.93
  target.y *= 0.93
  const moving = Math.abs(motion.x) + Math.abs(motion.y) + Math.abs(target.x) + Math.abs(target.y)
    + Math.abs(velocity.x) + Math.abs(velocity.y) > 0.002
  if (!moving)
    motion.x = motion.y = target.x = target.y = velocity.x = velocity.y = 0
  write(motion.x, motion.y)
  listeners.forEach(fn => fn())
  if (moving)
    raf = requestAnimationFrame(step)
}

function push(dx: number, dy: number) {
  target.x = Math.max(-LIMIT, Math.min(LIMIT, target.x + dx))
  target.y = Math.max(-LIMIT, Math.min(LIMIT, target.y + dy))
  if (!raf)
    raf = requestAnimationFrame(step)
}

/** Start following the page's motion. Safe to call more than once. */
export function bindSpectralMotion() {
  if (bound || typeof window === 'undefined')
    return
  bound = true
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    return

  let lastScroll = window.scrollY
  window.addEventListener('scroll', () => {
    const dy = window.scrollY - lastScroll
    lastScroll = window.scrollY
    // Content moves against the scroll; the split trails it.
    push(0, -dy * SCROLL_GAIN)
  }, { passive: true })

  let last: { x: number, y: number } | null = null
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch')
      return
    if (last)
      push((e.clientX - last.x) * POINTER_GAIN, (e.clientY - last.y) * POINTER_GAIN)
    last = { x: e.clientX, y: e.clientY }
  }, { passive: true })
}
