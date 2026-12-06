import assert from 'node:assert/strict'
import { it } from 'node:test'
import {
  assignSymbols,
  formatMass,
  formatNumber,
  formatSymbol,
  hasBody,
  numberProjects,
  projectLayoutOf,
  projectStatus,
  symbolCandidates,
} from '../theme/composables/project.ts'

it('gives the Matter link and the pages under it their layouts', () => {
  assert.equal(projectLayoutOf('/projects', '/projects'), 'projects')
  assert.equal(projectLayoutOf('/projects/', '/projects/'), 'projects')
  assert.equal(projectLayoutOf('/projects/valaxy', '/projects'), 'project')
  assert.equal(projectLayoutOf('/projectsx', '/projects'), null)
  assert.equal(projectLayoutOf('/posts/a', '/projects'), null)
  assert.equal(projectLayoutOf('/a', 'https://example.com/a'), null)
  assert.equal(projectLayoutOf('/a', '/'), null)
  assert.equal(projectLayoutOf('/a', undefined), null)
})

it('treats comment-only bodies as empty', () => {
  assert.equal(hasBody(''), false)
  assert.equal(hasBody('\n  <!-- todo -->\n'), false)
  assert.equal(hasBody('Notes'), true)
})

it('maps unknown statuses to stable', () => {
  assert.equal(projectStatus('active'), 'active')
  assert.equal(projectStatus('archived'), 'archived')
  assert.equal(projectStatus('dead'), 'stable')
  assert.equal(projectStatus(undefined), 'stable')
})

it('numbers projects oldest first and keeps pinned numbers', () => {
  const projects = [
    { path: '/p/c', date: '2024-01-01' },
    { path: '/p/a', date: '2022-01-01' },
    { path: '/p/old', date: '2020-01-01', number: 2 },
    { path: '/p/b', date: '2023-01-01' },
    { path: '/p/undated' },
  ]
  assert.deepEqual(numberProjects(projects).map(p => [p.n, p.path]), [
    [1, '/p/a'],
    [2, '/p/old'],
    [3, '/p/b'],
    [4, '/p/c'],
    [5, '/p/undated'],
  ])
  assert.deepEqual(numberProjects([{ path: '/x', number: '7' }, { path: '/y', number: 0 }]).map(p => p.n), [1, 7])
})

it('writes symbols like chemical symbols', () => {
  assert.equal(formatSymbol('vX'), 'Vx')
  assert.equal(formatSymbol(' fe '), 'Fe')
  assert.deepEqual(symbolCandidates('Valaxy Theme Mei').slice(0, 3), ['Vt', 'Va', 'Vl'])
  assert.deepEqual(symbolCandidates('dotfont').slice(0, 2), ['Do', 'Dt'])
  assert.deepEqual(symbolCandidates('点阵字体'), ['点'])
  assert.deepEqual(symbolCandidates(''), [])
})

it('assigns free symbols, explicit ones first', () => {
  assert.deepEqual(
    assignSymbols([{ title: 'Valaxy Theme' }, { title: 'Valaxy Tools' }, { title: 'Anything', symbol: 'vt' }]),
    ['Va', 'Vl', 'Vt'],
  )
})

it('formats mass and numbers', () => {
  assert.equal(formatMass(42), '42')
  assert.equal(formatMass(1234), '1.2k')
  assert.equal(formatMass(2_000_000), '2M')
  assert.equal(formatMass(' 3 MB '), '3 MB')
  assert.equal(formatMass(undefined), '')
  assert.equal(formatNumber(3), '03')
  assert.equal(formatNumber(118), '118')
})
