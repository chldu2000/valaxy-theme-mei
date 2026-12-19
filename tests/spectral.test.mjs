import assert from 'node:assert/strict'
import { it } from 'node:test'
import { dispersion, SPECTRAL_CENTRE, SPECTRAL_REACH, WAVELENGTHS } from '../theme/composables/spectral.ts'

it('leaves the centre wavelength in place and puts violet at the reach', () => {
  assert.equal(dispersion(SPECTRAL_CENTRE), 0)
  assert.equal(WAVELENGTHS.at(-1).k, SPECTRAL_REACH)
})

it('bends shorter wavelengths further, red the other way', () => {
  const ks = WAVELENGTHS.map(w => w.k)
  for (let i = 1; i < ks.length; i++)
    assert.ok(ks[i] > ks[i - 1], `${WAVELENGTHS[i].nm} nm should bend more than ${WAVELENGTHS[i - 1].nm} nm`)
  assert.ok(ks[0] < 0)
})

it('spreads violet further from the centre than red (Cauchy, 1/λ²)', () => {
  assert.ok(Math.abs(WAVELENGTHS.at(-1).k) > 2 * Math.abs(WAVELENGTHS[0].k))
})

it('has one colour per wavelength, seven in all', () => {
  assert.equal(WAVELENGTHS.length, 7)
})
