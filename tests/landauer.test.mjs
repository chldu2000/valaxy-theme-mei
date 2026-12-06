import assert from 'node:assert/strict'
import { it } from 'node:test'
import { landauerEnergy, scientific, superscript, utf8Bits } from '../theme/composables/landauer.ts'

it('gives kT ln 2 per bit at room temperature', () => {
  const perBit = landauerEnergy(1)
  assert.ok(Math.abs(perBit - 2.871e-21) < 1e-24, String(perBit))
  assert.ok(Math.abs(landauerEnergy(1, 600) - 2 * perBit) < 1e-30)
})

it('counts UTF-8 bits', () => {
  assert.equal(utf8Bits('a'), 8)
  assert.equal(utf8Bits('信'), 24)
  assert.equal(utf8Bits(''), 0)
})

it('formats in scientific notation', () => {
  assert.deepEqual(scientific(6.89e-17), { mantissa: '6.9', exponent: -17 })
  assert.deepEqual(scientific(2.871e-21, 3), { mantissa: '2.87', exponent: -21 })
  assert.deepEqual(scientific(0), { mantissa: '0', exponent: 0 })
  assert.equal(superscript(-17), '⁻¹⁷')
  assert.equal(superscript(3), '³')
})
