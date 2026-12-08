import assert from 'node:assert/strict'
import { it } from 'node:test'
import { asKeys, projectKeyOf } from '../theme/composables/aspects.ts'

it('reads one key or a list, trimmed and lower case', () => {
  assert.deepEqual(asKeys('Spectra'), ['spectra'])
  assert.deepEqual(asKeys([' Lamp ', 'lamp', 'Spectra', '', 3, null]), ['lamp', 'spectra'])
  assert.deepEqual(asKeys(undefined), [])
  assert.deepEqual(asKeys('  '), [])
})

it('keys a project by the last segment of its path', () => {
  assert.equal(projectKeyOf('/projects/Valaxy-Theme-MEI'), 'valaxy-theme-mei')
  assert.equal(projectKeyOf('/projects/lamp/'), 'lamp')
  assert.equal(projectKeyOf('/projects/lamp.html'), 'lamp')
  assert.equal(projectKeyOf('/projects/lamp/index.html'), 'lamp')
  assert.equal(projectKeyOf('/'), '')
})
