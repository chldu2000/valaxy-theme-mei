/**
 * Spectral split: content drawn once per wavelength, each copy offset by how
 * much a prism would bend that wavelength. Seven samples from red to violet;
 * Cauchy's law n(λ) = A + B/λ² makes the offset grow with 1/λ², so violet
 * bends furthest and red barely moves away from green.
 * Pure: used by MeiSpectral (SVG layers) and MeiField (canvas).
 */

/** Wavelength that stays in place, nm. */
export const SPECTRAL_CENTRE = 550

/** Offset of the violet end, in units of the caller's `spread`. */
export const SPECTRAL_REACH = 2.4

const NM = [650, 610, 580, 540, 500, 470, 430] as const

/**
 * Offset of wavelength `nm` in units of `spread`: (1/λ² − 1/λc²), scaled so
 * the shortest sample sits at SPECTRAL_REACH. Negative toward red.
 */
export function dispersion(nm: number) {
  const inv = (l: number) => 1 / (l * l)
  return ((inv(nm) - inv(SPECTRAL_CENTRE)) / (inv(NM[NM.length - 1]) - inv(SPECTRAL_CENTRE))) * SPECTRAL_REACH
}

/**
 * The seven samples, red → violet. Colour `i` is `--mei-w{i + 1}` (additive
 * light in dark mode, its complementary ink in light mode).
 */
export const WAVELENGTHS = NM.map(nm => ({ nm, k: Math.round(dispersion(nm) * 1000) / 1000 }))
