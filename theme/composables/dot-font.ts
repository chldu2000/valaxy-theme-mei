/**
 * 5 × 7 dot-matrix font, upper case only, with one accent row above the body.
 * Used by MeiDotWord to draw words as SVG dots.
 */

const BODY: Record<string, string> = {
  'A': '01110 10001 10001 11111 10001 10001 10001',
  'B': '11110 10001 10001 11110 10001 10001 11110',
  'C': '01110 10001 10000 10000 10000 10001 01110',
  'D': '11110 10001 10001 10001 10001 10001 11110',
  'E': '11111 10000 10000 11110 10000 10000 11111',
  'F': '11111 10000 10000 11110 10000 10000 10000',
  'G': '01110 10001 10000 10111 10001 10001 01111',
  'H': '10001 10001 10001 11111 10001 10001 10001',
  'I': '01110 00100 00100 00100 00100 00100 01110',
  'J': '00111 00010 00010 00010 00010 10010 01100',
  'K': '10001 10010 10100 11000 10100 10010 10001',
  'L': '10000 10000 10000 10000 10000 10000 11111',
  'M': '10001 11011 10101 10101 10001 10001 10001',
  'N': '10001 10001 11001 10101 10011 10001 10001',
  'O': '01110 10001 10001 10001 10001 10001 01110',
  'P': '11110 10001 10001 11110 10000 10000 10000',
  'Q': '01110 10001 10001 10001 10101 10010 01101',
  'R': '11110 10001 10001 11110 10100 10010 10001',
  'S': '01111 10000 10000 01110 00001 00001 11110',
  'T': '11111 00100 00100 00100 00100 00100 00100',
  'U': '10001 10001 10001 10001 10001 10001 01110',
  'V': '10001 10001 10001 10001 10001 01010 00100',
  'W': '10001 10001 10001 10101 10101 10101 01010',
  'X': '10001 10001 01010 00100 01010 10001 10001',
  'Y': '10001 10001 10001 01010 00100 00100 00100',
  'Z': '11111 00001 00010 00100 01000 10000 11111',
  '0': '01110 10001 10011 10101 11001 10001 01110',
  '1': '00100 01100 00100 00100 00100 00100 01110',
  '2': '01110 10001 00001 00010 00100 01000 11111',
  '3': '11111 00010 00100 00010 00001 10001 01110',
  '4': '00010 00110 01010 10010 11111 00010 00010',
  '5': '11111 10000 11110 00001 00001 10001 01110',
  '6': '00110 01000 10000 11110 10001 10001 01110',
  '7': '11111 00001 00010 00100 01000 01000 01000',
  '8': '01110 10001 10001 01110 10001 10001 01110',
  '9': '01110 10001 10001 01111 00001 00010 01100',
  '#': '01010 01010 11111 01010 11111 01010 01010',
  '%': '11000 11001 00010 00100 01000 10011 00011',
  '*': '00000 00100 10101 01110 10101 00100 00000',
  '+': '00000 00100 00100 11111 00100 00100 00000',
  '=': '00000 00000 11111 00000 11111 00000 00000',
  '/': '00000 00001 00010 00100 01000 10000 00000',
  '<': '00010 00100 01000 10000 01000 00100 00010',
  '>': '01000 00100 00010 00001 00010 00100 01000',
  'Δ': '00000 00100 01010 01010 10001 10001 11111',
  'Σ': '11111 10000 01000 00100 01000 10000 11111',
  'Ω': '01110 10001 10001 10001 01010 01010 11011',
  'Λ': '00100 00100 01010 01010 10001 10001 10001',
  '·': '00000 00000 00000 00100 00000 00000 00000',
  ' ': '00000 00000 00000 00000 00000 00000 00000',
}

/** Accented letters: base glyph plus one accent row. */
const ACCENTED: Record<string, [string, string]> = {
  É: ['E', '00010'],
  È: ['E', '01000'],
  Ê: ['E', '00100'],
  Á: ['A', '00010'],
  À: ['A', '01000'],
  Ö: ['O', '01010'],
  Ü: ['U', '01010'],
}

export const DOT_COLS = 5
/** One accent row + seven body rows. */
export const DOT_ROWS = 8

/** Characters that look good as scramble noise. */
export const DOT_NOISE = 'ABCDEFGHJKMNPQRSTUVWXYZ0123456789#%*+=/<>ΔΣΩΛ'

/** Whether every character of `text` has a dot glyph (no CJK, lower-case maps to upper). */
export function canDrawDots(text: string) {
  return [...text.toUpperCase()].every(ch => ch in BODY || ch in ACCENTED)
}

export function dotGlyph(ch: string): string[] {
  const [base, accent] = ACCENTED[ch] ?? [ch, '00000']
  const body = (BODY[base] ?? BODY[' ']).split(' ')
  return [accent, ...body]
}

export interface DotLayout {
  /** Lit dots; `index` is the character position. */
  on: { x: number, y: number, index: number }[]
  off: { x: number, y: number }[]
  width: number
  height: number
}

/** Lays out upper-cased text on a grid of `cell`-sized squares, one blank column between glyphs. */
export function layoutDots(text: string, cell = 10): DotLayout {
  const on: DotLayout['on'] = []
  const off: DotLayout['off'] = []
  const chars = [...text.toUpperCase()]
  chars.forEach((ch, index) => {
    const rows = dotGlyph(ch)
    const x0 = index * (DOT_COLS + 1) * cell
    rows.forEach((row, ry) => {
      for (let rx = 0; rx < DOT_COLS; rx++) {
        const dot = { x: x0 + rx * cell + cell / 2, y: ry * cell + cell / 2 }
        if (row[rx] === '1')
          on.push({ ...dot, index })
        else
          off.push(dot)
      }
    })
  })
  return {
    on,
    off,
    width: Math.max(cell, (chars.length * (DOT_COLS + 1) - 1) * cell),
    height: DOT_ROWS * cell,
  }
}
