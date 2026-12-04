import assert from 'node:assert/strict'
import { it } from 'node:test'
import { HABITAT_ART, spacecraft } from '../theme/composables/habitat.ts'

const size = value => JSON.stringify(value).length

it('draws every habitat with outlines, seams, hidden lines and hatching', () => {
  for (const [kind, art] of Object.entries(HABITAT_ART)) {
    for (const layer of ['edge', 'seam', 'hidden', 'hatch'])
      assert.match(art[layer], /^M[\d.-]+ [\d.-]+L/, `${kind}.${layer}`)
    assert.ok(art.ships.length > 0, `${kind} has shuttles`)
  }
})

it('is deterministic, so server and client render the same markup', async () => {
  const again = await import(`../theme/composables/habitat.ts?again=${Date.now()}`)
  assert.equal(JSON.stringify(again.HABITAT_ART), JSON.stringify(HABITAT_ART))
})

it('stays within a path budget for server-rendered pages', () => {
  // Outlines are drawn three times (colour channels), everything else once.
  for (const [kind, art] of Object.entries(HABITAT_ART))
    assert.ok(size(art) + 2 * size(art.edge) < 60_000, `${kind}: ${size(art)} bytes`)
})

it('keeps coordinates finite', () => {
  const all = JSON.stringify(HABITAT_ART) + spacecraft(0, 0, 45)
  assert.doesNotMatch(all, /NaN|Infinity/)
})
