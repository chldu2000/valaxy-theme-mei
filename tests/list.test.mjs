import assert from 'node:assert/strict'
import { it } from 'node:test'
import { ageScale, channelValues, listItems, normalizeList, redshift, shownFields, VISIBLE_DAYS } from '../theme/composables/list.ts'

it('reads a bare list of items as one default section', () => {
  const [section, ...rest] = normalizeList([{ title: 'A' }, { title: 'B', date: '2026-11' }])
  assert.equal(rest.length, 0)
  assert.equal(section.style, 'spectrum')
  assert.deepEqual(Object.keys(section.encode).sort(), ['depth', 'position', 'width'])
  assert.deepEqual(section.items.map(i => i.title), ['B', 'A'], 'dated before undated')
})

it('reads one section and a list of sections', () => {
  assert.equal(normalizeList({ style: 'shelf', items: [{ title: 'A' }] })[0].style, 'shelf')
  const many = normalizeList([{ title: 'x', items: [{ title: 'A' }] }, { style: 'wave', items: [{ title: 'B' }] }])
  assert.deepEqual(many.map(s => s.style), ['spectrum', 'wave'])
})

it('drops items without a title and unknown styles fall back to spectrum', () => {
  const [section] = normalizeList({ style: 'bogus', items: [{ title: '' }, { by: 'x' }, { title: 'ok' }] })
  assert.equal(section.style, 'spectrum')
  assert.deepEqual(section.items.map(i => i.title), ['ok'])
})

it('puts items in progress first, then newest', () => {
  const [section] = normalizeList([
    { title: 'old', date: '2020' },
    { title: 'new', date: '2026-12-01' },
    { title: 'reading', date: '2019', now: true, progress: 2 },
  ])
  assert.deepEqual(section.items.map(i => i.title), ['reading', 'new', 'old'])
  assert.equal(section.items[0].progress, 1, 'progress is clamped')
  assert.equal(section.items[1].progress, null, 'only items in progress have progress')
})

it('keeps custom numbers for encodings and lets `false` turn a channel off', () => {
  const [section] = normalizeList({
    encode: { position: { field: 'km', unit: ' km' }, depth: false, bogus: 'size' },
    items: [{ title: 'a', km: 10 }, { title: 'b', km: 30 }, { title: 'c' }],
  })
  assert.equal(section.encode.depth, undefined)
  assert.equal(section.encode.bogus, undefined, 'channels of other styles are ignored')
  assert.deepEqual(channelValues(section, 'position', 0), [0, 1, null])
  assert.deepEqual(shownFields(section), [{ field: 'km', unit: ' km' }])
})

it('maps a reversed domain onto a flipped channel', () => {
  const [section] = normalizeList({ encode: { position: { field: 'r', domain: [5, 1] } }, items: [{ title: 'a', r: 5 }, { title: 'b', r: 1 }] })
  assert.deepEqual(channelValues(section, 'position', 0), [0, 1])
})

it('returns nothing to map when no item has the field', () => {
  const [section] = normalizeList({ encode: { width: 'pages' }, items: [{ title: 'a' }] })
  assert.deepEqual(channelValues(section, 'width', 0), [null])
})

it('ages on a log scale, capped at four years', () => {
  assert.equal(ageScale(0), 0)
  assert.equal(ageScale(VISIBLE_DAYS), 1)
  assert.equal(ageScale(VISIBLE_DAYS * 3), 1)
  assert.ok(ageScale(30) > 30 / VISIBLE_DAYS, 'the first month takes more than its share')
  assert.ok(redshift(0) > 0 && redshift(VISIBLE_DAYS) < 1, 'margins at both ends')
})

it('counts recency and age from the given now', () => {
  const now = Date.UTC(2026, 11, 20)
  const [section] = normalizeList({ style: 'shelf', items: [{ title: 'a', date: '2026-12-20' }, { title: 'b', date: '2025-12-20' }] })
  const [a, b] = channelValues(section, 'density', now)
  assert.equal(a, 1)
  assert.ok(b > 0 && b < 0.3)
})

it('gathers every item of every section for the Existence page', () => {
  const items = listItems([{ items: [{ title: 'a', now: true }] }, { items: [{ title: 'b' }, { title: 'c' }] }])
  assert.deepEqual(items.map(i => i.title), ['a', 'b', 'c'])
})
