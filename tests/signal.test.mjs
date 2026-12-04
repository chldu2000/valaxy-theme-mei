import assert from 'node:assert/strict'
import { it } from 'node:test'
import {
  DENSITY_MAX,
  DENSITY_MIN,
  groupByYear,
  nearestLine,
  parseWordCount,
  signalDensity,
  SPECTRUM_PAD,
  spectrumPosition,
} from '../theme/composables/signal.ts'

it('parses Valaxy word counts', () => {
  assert.equal(parseWordCount('834'), 834)
  assert.equal(parseWordCount('1.2k'), 1200)
  assert.equal(parseWordCount(' 3K '), 3000)
  assert.equal(parseWordCount(560), 560)
  assert.equal(parseWordCount(''), null)
  assert.equal(parseWordCount('0'), null)
  assert.equal(parseWordCount('many'), null)
  assert.equal(parseWordCount(undefined), null)
})

it('grows density logarithmically within bounds', () => {
  assert.equal(signalDensity(null), 0)
  assert.equal(signalDensity(10), DENSITY_MIN)
  assert.equal(signalDensity(100), 3)
  assert.equal(signalDensity(200), 6)
  assert.equal(signalDensity(800), 12)
  assert.equal(signalDensity(1e6), DENSITY_MAX)
})

it('groups posts by year, newest first, ignoring undated posts', () => {
  const posts = [
    { path: '/posts/a', date: '2022-03-22' },
    { path: '/posts/b', date: '2024-01-02', top: 1 },
    { path: '/posts/c', date: '2022-11-01' },
    { path: '/posts/d' },
    { path: '/posts/e', date: '2022-11-01' },
  ]
  const groups = groupByYear(posts, p => String(new Date(p.date).getUTCFullYear()))
  assert.deepEqual(groups.map(g => [g.year, g.posts.map(p => p.path)]), [
    ['2024', ['/posts/b']],
    ['2022', ['/posts/c', '/posts/e', '/posts/a']],
  ])
})

it('orders by updated when asked, falling back to date', () => {
  const posts = [
    { path: '/posts/a', date: '2020-01-01', updated: '2025-01-01' },
    { path: '/posts/b', date: '2023-01-01' },
  ]
  const groups = groupByYear(posts, () => 'all', 'updated')
  assert.deepEqual(groups[0].posts.map(p => p.path), ['/posts/a', '/posts/b'])
})

it('places moments on the spectrum inside the padding', () => {
  assert.equal(spectrumPosition(5, 5, 5), 0.5)
  assert.equal(spectrumPosition(0, 0, 10), SPECTRUM_PAD)
  assert.equal(spectrumPosition(10, 0, 10), 1 - SPECTRUM_PAD)
  assert.equal(spectrumPosition(5, 0, 10), 0.5)
  assert.equal(spectrumPosition(-3, 0, 10), SPECTRUM_PAD)
})

it('finds the nearest line', () => {
  assert.equal(nearestLine([], 0.4), -1)
  assert.equal(nearestLine([0.1, 0.5, 0.9], 0.62), 1)
  assert.equal(nearestLine([0.1, 0.5, 0.9], 0.95), 2)
})
