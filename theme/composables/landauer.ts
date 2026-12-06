/**
 * Landauer's principle: erasing one bit at temperature T dissipates at least
 * kT ln 2. Used for the note at the end of a post: the least energy needed to
 * erase it. Pure helpers only, so they can be tested without a Vue app.
 */

/** Boltzmann constant, J/K (exact since the 2019 SI). */
export const BOLTZMANN = 1.380649e-23

export const ROOM_TEMPERATURE = 300

/** Least energy, in joules, to erase `bits` at temperature `kelvin`. */
export function landauerEnergy(bits: number, kelvin = ROOM_TEMPERATURE) {
  return bits * BOLTZMANN * kelvin * Math.LN2
}

/** Bits of text stored as UTF-8. */
export function utf8Bits(text: string) {
  return new TextEncoder().encode(text).length * 8
}

/** `6.9e-17` → `{ mantissa: '6.9', exponent: -17 }`, with `digits` significant digits. */
export function scientific(value: number, digits = 2) {
  if (!(value > 0) || !Number.isFinite(value))
    return { mantissa: '0', exponent: 0 }
  const [mantissa, exponent] = value.toExponential(digits - 1).split('e')
  return { mantissa, exponent: Number(exponent) }
}

const SUPERSCRIPT: Record<string, string> = {
  '-': '⁻',
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
}

/** `-17` → `⁻¹⁷` */
export function superscript(n: number) {
  return [...String(n)].map(char => SUPERSCRIPT[char] ?? char).join('')
}
