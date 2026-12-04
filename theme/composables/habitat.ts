/**
 * Procedural line art for the zone habitats (MeiHabitat.vue), drawn like a
 * technical engraving rather than flat geometry:
 *
 * - static structure is modelled as 3D surfaces (sphere, torus, cylinder),
 *   projected orthographically into the 200 × 200 viewBox;
 * - edges facing the viewer are solid, edges facing away go to a separate
 *   "hidden" layer that is drawn dashed and faint;
 * - shading is hatching: surface lines kept only where the surface turns away
 *   from the light, more of them the darker it gets.
 *
 * Bodies of revolution look the same at every turn, so this static drawing
 * stays correct while the moving details (CSS-driven) rotate over it.
 * Pure and deterministic: computed once at import, identical on server and client.
 */

type V3 = [number, number, number]

interface Sample {
  p: V3
  /** Outward surface normal; without it the sample is always visible and fully lit. */
  n?: V3
}

const DEG = Math.PI / 180
const sin = (deg: number) => Math.sin(deg * DEG)
const cos = (deg: number) => Math.cos(deg * DEG)

function unit(v: V3): V3 {
  const l = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / l, v[1] / l, v[2] / l]
}

/** `n + 1` evenly spaced values from a to b inclusive. */
export function steps(a: number, b: number, n: number) {
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
}

/** Compact number for path data. */
const f = (n: number) => `${Math.round(n * 10) / 10}`

/** Small seeded PRNG so textures are identical on every render. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Orthographic camera: world y is up. `yaw` turns the model about y, then
 * `tilt` looks down on it from above. Screen x = cx + x′, screen y = cy − y′;
 * z′ points at the viewer.
 */
class Sketch {
  private cx: number
  private cy: number
  private ce: number
  private se: number
  private ca: number
  private sa: number
  private light: V3
  private layers: Record<string, string[]> = {}

  constructor(cx: number, cy: number, tilt: number, yaw: number, light: V3) {
    this.cx = cx
    this.cy = cy
    this.ce = cos(tilt)
    this.se = sin(tilt)
    this.ca = cos(yaw)
    this.sa = sin(yaw)
    this.light = unit(light)
  }

  private turn([x, y, z]: V3): V3 {
    const x1 = x * this.ca + z * this.sa
    const z1 = -x * this.sa + z * this.ca
    return [x1, y * this.ce - z1 * this.se, y * this.se + z1 * this.ce]
  }

  /** Screen position of a world point. */
  at(p: V3): [number, number] {
    const q = this.turn(p)
    return [this.cx + q[0], this.cy - q[1]]
  }

  add(layer: string, d: string) {
    (this.layers[layer] ??= []).push(d)
  }

  /**
   * Draws a sampled curve into `layer`. With `cull`, stretches facing away
   * from the viewer are dropped (or sent to `hidden`). With `keep`, only
   * stretches whose light level passes are drawn — that is how hatching works.
   */
  curve(samples: Sample[], { layer, hidden, cull = true, keep }: {
    layer: string
    hidden?: string
    cull?: boolean
    keep?: (light: number) => boolean
  }) {
    const runs: Record<string, string[][]> = { shown: [], hidden: [] }
    const open: Record<string, string[] | null> = { shown: null, hidden: null }

    for (const s of samples) {
      const [x, y] = this.at(s.p)
      let facing = true
      let lit = 1
      if (s.n) {
        const n = this.turn(s.n)
        facing = n[2] > 0
        lit = Math.max(0, n[0] * this.light[0] + n[1] * this.light[1] + n[2] * this.light[2])
      }
      const shown = (!cull || facing) && (!keep || keep(lit))
      const back = !!hidden && cull && !facing
      for (const [kind, on] of [['shown', shown], ['hidden', back]] as const) {
        if (on) {
          if (!open[kind])
            runs[kind].push(open[kind] = [])
          open[kind]!.push(`${f(x)} ${f(y)}`)
        }
        else {
          open[kind] = null
        }
      }
    }

    const emit = (target: string, list: string[][]) => {
      for (const run of list) {
        if (run.length > 1)
          this.add(target, `M${run[0]}L${run.slice(1).join(' ')}`)
      }
    }
    emit(layer, runs.shown)
    if (hidden)
      emit(hidden, runs.hidden)
  }

  /** Straight segment between two world points, always drawn. */
  line(layer: string, a: V3, b: V3) {
    const [x1, y1] = this.at(a)
    const [x2, y2] = this.at(b)
    this.add(layer, `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`)
  }

  /**
   * Lattice truss between two rails, `a` → `b` offset by ±`half` along `across`.
   * Rails plus alternating diagonals every `pitch`.
   */
  truss(layer: string, a: V3, b: V3, across: V3, half: number, pitch: number) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    const n = Math.max(1, Math.round(len / pitch))
    const at = (t: number, side: number): V3 => [
      a[0] + (b[0] - a[0]) * t + across[0] * half * side,
      a[1] + (b[1] - a[1]) * t + across[1] * half * side,
      a[2] + (b[2] - a[2]) * t + across[2] * half * side,
    ]
    this.line(layer, at(0, -1), at(1, -1))
    this.line(layer, at(0, 1), at(1, 1))
    for (let i = 0; i < n; i++)
      this.line(layer, at(i / n, i % 2 ? 1 : -1), at((i + 1) / n, i % 2 ? -1 : 1))
  }

  get(layer: string) {
    return (this.layers[layer] ?? []).join('')
  }
}

/** Hatch tone: line `i` of a family is kept below a light level that varies with i, so darker areas collect more lines. */
const TONES = [1, 0.45, 0.75, 0.25]
function tone(i: number, max = 0.55) {
  return (lit: number) => lit < max * TONES[i % TONES.length]
}

function sphere(c: V3, R: number) {
  return (lat: number, lon: number): Sample => {
    const n: V3 = [cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon)]
    return { p: [c[0] + R * n[0], c[1] + R * n[1], c[2] + R * n[2]], n }
  }
}

/** Torus around the y axis: `lon` around the ring, `psi` around the tube (0 = outside, 90 = top). */
function torus(c: V3, R: number, r: number) {
  return (lon: number, psi: number): Sample => {
    const n: V3 = [cos(psi) * sin(lon), sin(psi), cos(psi) * cos(lon)]
    const k = R + r * cos(psi)
    return { p: [c[0] + k * sin(lon), c[1] + r * sin(psi), c[2] + k * cos(lon)], n }
  }
}

/** Cylinder along the x axis: `psi` 90 = top, 0 = facing the front. */
function barrel(c: V3, r: number) {
  return (x: number, psi: number): Sample => {
    const n: V3 = [0, sin(psi), cos(psi)]
    return { p: [c[0] + x, c[1] + r * n[1], c[2] + r * n[2]], n }
  }
}

/** Plane path for a small spacecraft: nose cone, hull, engine bell, fins; `angle` is its heading in degrees. */
export function spacecraft(x: number, y: number, angle: number, size = 1) {
  const c = cos(angle) * size
  const s = sin(angle) * size
  const p = (u: number, w: number) => `${f(x + u * c - w * s)} ${f(y + u * s + w * c)}`
  return [
    `M${p(2.6, -1.4)}Q${p(5.2, 0)} ${p(2.6, 1.4)}`,
    `M${p(2.6, -1.4)}L${p(-3, -1.4)} ${p(-3, 1.4)} ${p(2.6, 1.4)}`,
    `M${p(1.4, -1.4)}L${p(1.4, 1.4)}M${p(-1, -1.4)}L${p(-1, 1.4)}`,
    `M${p(-3, -0.9)}L${p(-4.6, -1.7)} ${p(-4.6, 1.7)} ${p(-3, 0.9)}`,
    `M${p(-0.6, -1.4)}L${p(-3, -3.2)} ${p(-3, -1.4)}M${p(-0.6, 1.4)}L${p(-3, 3.2)} ${p(-3, 1.4)}`,
    `M${p(0.6, -1.4)}L${p(-0.4, -2.2)}`,
  ].join('')
}

/** Radial segments from r0 to r1 at the given angles (degrees), around the origin. */
export function radials(angles: number[], r0: number, r1: number) {
  return angles.map(a => `M${f(r0 * cos(a))} ${f(r0 * sin(a))}L${f(r1 * cos(a))} ${f(r1 * sin(a))}`).join('')
}

/** Circle of radius r around the origin, as a path (for plane groups). */
function ring(r: number) {
  return `M${f(r)} 0A${f(r)} ${f(r)} 0 1 1 ${f(-r)} 0A${f(r)} ${f(r)} 0 1 1 ${f(r)} 0`
}

// --- M · Bernal sphere -------------------------------------------------------

function bernal() {
  const k = new Sketch(100, 100, 13, 0, [-0.5, 0.6, 0.62])
  const R = 58
  const S = sphere([0, 0, 0], R)
  const around = (fn: (lon: number) => Sample, n = 72) => steps(0, 360, n).map(fn)

  // Shell: equator and the polar window rims are structural; latitudes are plating seams.
  for (const lat of [0, -73, 73])
    k.curve(around(lon => S(lat, lon)), { layer: 'edge', hidden: 'hidden' })
  for (const lat of [-60, -45, -30, -15, -4, 4, 15, 30, 45, 60])
    k.curve(around(lon => S(lat, lon)), { layer: 'seam', hidden: 'hidden' })

  // Shading: latitude hatching, cross-hatched along meridians in the deepest shadow.
  steps(-84, 84, 48).forEach((lat, i) => k.curve(around(lon => S(lat, lon), 48), { layer: 'hatch', keep: tone(i) }))
  for (const lon of steps(0, 355, 71))
    k.curve(steps(-84, 84, 24).map(lat => S(lat, lon)), { layer: 'hatch', keep: lit => lit < 0.1 })

  // Polar mirrors: funnels opening away from the sphere, ribbed, with a heavy rim.
  for (const sgn of [1, -1]) {
    const cone = (u: number, lon: number): Sample => ({
      p: [(17 + 16 * u) * sin(lon), sgn * (55.5 + 8 * u), (17 + 16 * u) * cos(lon)],
      n: sgn > 0 ? undefined : [sin(lon), 0, cos(lon)],
    })
    k.curve(around(lon => cone(1, lon)), { layer: 'edge', hidden: 'hidden' })
    for (const u of [0.35, 0.7])
      k.curve(around(lon => cone(u, lon)), { layer: 'seam' })
    for (const lon of steps(0, 345, 23))
      k.curve([cone(0, lon), cone(1, lon)], { layer: 'seam' })
  }

  // Agricultural rings: five small tori stacked on each end of the spindle.
  for (const sgn of [1, -1]) {
    for (let i = 0; i < 5; i++) {
      const T = torus([0, sgn * (70 + i * 4.6), 0], 20, 2.2)
      k.curve(around(lon => T(lon, 0), 36), { layer: 'edge' })
      k.curve(around(lon => T(lon, 90), 36), { layer: 'seam' })
      for (const lon of steps(0, 330, 11))
        k.curve(steps(0, 360, 8).map(psi => T(lon, psi)), { layer: 'seam' })
      steps(0, 300, 5).forEach((psi, j) => k.curve(around(lon => T(lon, psi), 30), { layer: 'hatch', keep: tone(j, 0.4) }))
    }
  }

  // Spindle trusses from the poles through the ring stacks to the docking ports.
  for (const sgn of [1, -1]) {
    k.truss('seam', [0, sgn * 57, 0], [0, sgn * 97, 0], [1, 0, 0], 1.6, 3)
    const port = (y: number) => around(lon => ({ p: [4 * sin(lon), sgn * y, 4 * cos(lon)], n: [sin(lon), 0, cos(lon)] }), 24)
    k.curve(port(97), { layer: 'edge', cull: false })
    k.curve(port(101), { layer: 'edge', hidden: 'hidden' })
    k.line('edge', [-4, sgn * 97, 0], [-4, sgn * 101, 0])
    k.line('edge', [4, sgn * 97, 0], [4, sgn * 101, 0])
  }

  return {
    edge: k.get('edge'),
    seam: k.get('seam'),
    hidden: k.get('hidden'),
    hatch: k.get('hatch'),
    ships: [
      { d: spacecraft(100, -6, 90), from: '0 -26px', delay: '0s' },
      { d: spacecraft(100, 206, -90), from: '0 26px', delay: '-8s' },
    ],
  }
}

// --- E · Stanford torus ------------------------------------------------------

function stanford() {
  const TILT = 21
  const k = new Sketch(100, 114, TILT, 0, [-0.45, 0.65, 0.6])
  const T = torus([0, 0, 0], 73, 9)
  const around = (fn: (lon: number) => Sample, n = 90) => steps(0, 360, n).map(fn)

  // Outline: where the tube turns from facing us to facing away.
  for (const side of [0, 180]) {
    k.curve(around((lon) => {
      const psi = Math.atan2(-cos(lon) * cos(TILT), sin(TILT)) / DEG + side
      return { p: T(lon, psi).p }
    }, 120), { layer: 'edge' })
  }
  // Ring frames and longitudinal seams of the habitat tube.
  for (const lon of steps(0, 352.5, 47))
    k.curve(steps(0, 360, 18).map(psi => T(lon, psi)), { layer: 'seam' })
  for (const psi of [0, 90, 180, 270])
    k.curve(around(lon => T(lon, psi)), { layer: 'seam', hidden: 'hidden' })
  steps(0, 350, 35).forEach((psi, i) => k.curve(around(lon => T(lon, psi)), { layer: 'hatch', keep: tone(i) }))

  // Hub: a small sphere at the centre.
  const H = sphere([0, 0, 0], 10)
  for (const lat of [-40, 0, 40])
    k.curve(steps(0, 360, 36).map(lon => H(lat, lon)), { layer: 'seam', hidden: 'hidden' })
  steps(-80, 80, 20).forEach((lat, i) => k.curve(steps(0, 360, 36).map(lon => H(lat, lon)), { layer: 'hatch', keep: tone(i) }))

  // Mast truss up to the primary mirror, docking spine down to the port.
  const mirrorY = (114 - 34) / cos(TILT)
  k.truss('seam', [0, 10, 0], [0, mirrorY, 0], [1, 0, 0], 1.5, 4)
  k.truss('seam', [0, -10, 0], [0, -(151 - 114) / cos(TILT), 0], [1, 0, 0], 1.2, 3)

  // Primary mirror, in its own plane: panel rings, ribs, glints across the glass.
  const glints = [-38, -30, -22, 14, 20].map((d) => {
    const h = Math.sqrt(56 * 56 - d * d)
    const a = 35
    const p = (t: number) => `${f(d * cos(a) - t * sin(a))} ${f(d * sin(a) + t * cos(a))}`
    return `M${p(-h)}L${p(h)}`
  }).join('')
  const mirror = {
    edge: ring(56),
    seam: [20, 32, 44].map(ring).join('') + radials(steps(0, 345, 23), 20, 56),
    glint: glints,
  }

  // Secondary mirrors: a ring of angled panels above the wheel (plane coordinates).
  const secondary = steps(0, 351, 39).map((a) => {
    const p = (r: number, da: number) => `${f(r * cos(a + da))} ${f(r * sin(a + da))}`
    return `M${p(75, -3.6)}L${p(83, -3)} ${p(83, 3)} ${p(75, 3.6)}Z`
  }).join('')

  // Spokes: tubes with collars, in the turning wheel plane.
  const spokes = [0, 60, 120, 180, 240, 300].map((a) => {
    const c = cos(a)
    const s = sin(a)
    const p = (r: number, o: number) => `${f(r * c - o * s)} ${f(r * s + o * c)}`
    const rails = [-1.8, 1.8].map(o => `M${p(10, o)}L${p(64, o)}`).join('')
    const collars = steps(16, 58, 7).map(r => `M${p(r, -2.4)}L${p(r, 2.4)}`).join('')
    return rails + collars
  }).join('')

  // Solar arrays either side of the docking port, gridded into cells.
  const panel = (sgn: number) => {
    const x0 = 100 + sgn * 8
    const x1 = 100 + sgn * 44
    const y = (x: number) => 153 + ((x - x0) / (x1 - x0)) * 4
    const parts = [`M${x0} ${f(y(x0))}L${x1} ${f(y(x1))}L${x1} ${f(y(x1) + 6)}L${x0} ${f(y(x0) + 6)}Z`]
    for (const t of steps(0, 1, 8).slice(1, -1)) {
      const x = x0 + (x1 - x0) * t
      parts.push(`M${f(x)} ${f(y(x))}v6`)
    }
    parts.push(`M${x0} ${f(y(x0) + 3)}L${x1} ${f(y(x1) + 3)}`)
    return parts.join('')
  }

  return {
    edge: k.get('edge'),
    seam: k.get('seam'),
    hidden: k.get('hidden'),
    hatch: k.get('hatch'),
    mirror,
    secondary,
    spokes,
    solar: panel(-1) + panel(1),
    ships: [{ d: spacecraft(100, 166, -90), from: '0 26px', delay: '0s' }],
  }
}

// --- I · O'Neill cylinder ----------------------------------------------------

function oneill() {
  const k = new Sketch(100, 100, 0, -17.1, [0.5, 0.62, 0.6])
  const L = 52.3
  const B = barrel([0, 0, 0], 34)

  // Hull: top and bottom outline, bulkhead rings (front half solid), the sun-end rim.
  for (const psi of [90, -90])
    k.curve([B(-L, psi), B(L, psi)], { layer: 'edge', cull: false })
  steps(-L, L, 6).forEach((x, i) => {
    const rim = steps(0, 360, 60).map(psi => B(x, psi))
    if (i === 6)
      k.curve(rim, { layer: 'edge', cull: false })
    else
      k.curve(rim, { layer: i === 0 ? 'edge' : 'seam', hidden: 'hidden' })
  })
  // Engraved shading: straight lines along the barrel, closer together toward the shadow.
  steps(-180, 174, 59).forEach((psi, i) => k.curve([B(-L, psi), B(L, psi)], { layer: 'hatch', keep: tone(i, 0.6) }))

  // Strip textures, drawn in band coordinates (x along the barrel, y across the band, ±17);
  // MeiHabitat moves and foreshortens each band as the barrel turns.
  const rnd = random(7)
  const land = () => {
    const parts = ['M52 17H148']
    // A river meandering down the valley.
    const river = steps(54, 146, 46).map((x) => {
      const y = 4 * Math.sin(x / 7) + 2.5 * Math.sin(x / 3.1 + 1)
      return `${f(x)} ${f(y)}`
    })
    parts.push(`M${river[0]}L${river.slice(1).join(' ')}`)
    // Field boundaries and small settlements along the banks.
    for (let x = 56; x < 146; x += 3 + rnd() * 5) {
      const side = rnd() > 0.5 ? 1 : -1
      parts.push(`M${f(x)} ${f(side * (8 + rnd() * 2))}V${f(side * 16)}`)
      if (rnd() > 0.78)
        parts.push(`M${f(x + 1)} ${f(side * 11)}h2.2v${f(side * 2.2)}h-2.2z`)
    }
    return parts.join('')
  }
  const windows = () => {
    const parts = ['M52 17H148', 'M52 -14H148M52 14H148', 'M52 0H148']
    for (let x = 56; x <= 146; x += 4.5)
      parts.push(`M${f(x)} -14V14`)
    return parts.join('')
  }
  const bands = Array.from({ length: 6 }, (_, i) => ({ phase: i / 6 + 1 / 12, window: i % 2 === 0, d: i % 2 === 0 ? windows() : land() }))

  // Hinged mirrors: framed panels with a lattice of struts, a mast and stay cables.
  const mirror = (flip: boolean) => {
    const y = (v: number) => (flip ? 200 - v : v)
    const A = (t: number): [number, number] => [150 - 88 * t, y(66 - 36 * t)]
    const Bm = (t: number): [number, number] => [144 - 84 * t, y(64 - 32 * t)]
    const mix = (t: number, u: number) => {
      const a = A(t)
      const b = Bm(t)
      return `${f(a[0] + (b[0] - a[0]) * u)} ${f(a[1] + (b[1] - a[1]) * u)}`
    }
    const parts = [`M${mix(0, 0)}L${mix(1, 0)}`, `M${mix(0, 1)}L${mix(1, 1)}`, `M${mix(1, 0)}L${mix(1, 1)}`]
    const panels = [`M${mix(0, 0.5)}L${mix(1, 0.5)}`]
    const struts: string[] = []
    const n = 14
    for (let i = 0; i < n; i++)
      struts.push(`M${mix(i / n, i % 2)}L${mix((i + 1) / n, (i + 1) % 2)}`)
    for (const t of steps(0, 1, 7))
      panels.push(`M${mix(t, 0)}L${mix(t, 1)}`)
    // Mast at the hinge and stays out to the mirror.
    const mast = `${f(156)} ${f(y(48))}`
    parts.push(`M150 ${f(y(66))}L${mast}`)
    const stays = [0.45, 0.8, 1].map(t => `M${mast}L${mix(t, 0)}`).join('')
    return { edge: parts.join(''), seam: panels.join(''), fine: struts.join('') + stays }
  }

  // End cap facing the sun (plane coordinates, foreshortened by MeiHabitat).
  const cap = {
    seam: [12, 22, 29].map(ring).join('') + radials(steps(0, 330, 11), 12, 34),
  }

  const pod = 'M166.8 97.6a1.2 1.2 0 0 1 2.4 0v4.8a1.2 1.2 0 0 1 -2.4 0z'

  // Power station beyond the pods: a dish facing the sun with its feed struts, finned radiators along the axis.
  const radiator = (sgn: number) => {
    const parts = [`M192 ${100 + sgn * 3}V${100 + sgn * 26}`]
    for (let i = 1; i <= 7; i++)
      parts.push(`M189.5 ${f(100 + sgn * (3 + i * 3.2))}h5`)
    return parts.join('')
  }
  const station = `M189 89a5 11 0 0 0 0 22M189 89L196 100L189 111M187.2 94.5L196 100L187.2 105.5${radiator(1)}${radiator(-1)}`

  return {
    edge: k.get('edge'),
    seam: k.get('seam'),
    hidden: k.get('hidden'),
    hatch: k.get('hatch'),
    bands,
    mirrorTop: mirror(false),
    mirrorBottom: mirror(true),
    cap,
    pod,
    station,
    ships: [{ d: spacecraft(-5, 100, 0), from: '-26px 0', delay: '0s' }],
  }
}

export const HABITAT_ART = {
  matter: bernal(),
  energy: stanford(),
  information: oneill(),
}
