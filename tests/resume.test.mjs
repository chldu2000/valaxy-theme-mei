import assert from 'node:assert/strict'
import { it } from 'node:test'
import {
  formatMonth,
  isPresent,
  layoutLevels,
  mediumClass,
  normalizeContacts,
  normalizeLevels,
  normalizeSkills,
  parseMonth,
  printableLink,
  resumeLayoutOf,
  skillLevel,
  trackOrder,
} from '../theme/composables/resume.ts'

it('gives only the Energy link itself the resume layout', () => {
  assert.equal(resumeLayoutOf('/about', '/about'), 'resume')
  assert.equal(resumeLayoutOf('/about/', '/about'), 'resume')
  assert.equal(resumeLayoutOf('/about/index.html', '/about/'), 'resume')
  assert.equal(resumeLayoutOf('/about/x', '/about'), null)
  assert.equal(resumeLayoutOf('/a', 'https://example.com/a'), null)
  assert.equal(resumeLayoutOf('/', '/'), null)
  assert.equal(resumeLayoutOf('/a', undefined), null)
})

it('reads months in the usual spellings', () => {
  assert.deepEqual(parseMonth('2016-09'), { year: 2016, month: 9 })
  assert.deepEqual(parseMonth('2016.9'), { year: 2016, month: 9 })
  assert.deepEqual(parseMonth('2016'), { year: 2016, month: null })
  assert.deepEqual(parseMonth(2016), { year: 2016, month: null })
  assert.deepEqual(parseMonth('2016-09-01T00:00:00.000Z'), { year: 2016, month: 9 })
  assert.deepEqual(parseMonth(new Date(Date.UTC(2020, 5, 1))), { year: 2020, month: 6 })
  assert.equal(parseMonth('2016-13'), null)
  assert.equal(parseMonth('soon'), null)
  assert.equal(formatMonth({ year: 2016, month: 9 }), '2016.09')
  assert.equal(formatMonth({ year: 2016, month: null }), '2016')
  assert.ok(isPresent(undefined))
  assert.ok(isPresent('Present'))
  assert.ok(isPresent('至今'))
  assert.ok(!isPresent('2020-01'))
})

it('marks entries shown in only one medium', () => {
  assert.equal(mediumClass({}), undefined)
  assert.equal(mediumClass({ print: false }), 'mei-web-only')
  assert.equal(mediumClass({ web: false }), 'mei-print-only')
})

const levels = normalizeLevels([
  { id: 'school', track: 'Education', title: 'School', start: '2012-09', end: '2016-06' },
  { id: 'bsc', track: 'Education', title: 'BSc', start: '2016-09', end: '2020-06', next: 'job', photon: 'Thesis', highlights: ['a', { text: 'b', web: false }] },
  { id: 'intern', track: 'Work', title: 'Intern', start: '2019-07', end: '2019-09', print: false },
  { id: 'job', track: 'Work', title: 'Job', start: '2020-07' },
  { title: '' },
])

it('normalizes levels and their highlights', () => {
  assert.equal(levels.length, 4)
  assert.equal(levels[3].end, null)
  assert.deepEqual(levels[1].highlights, [
    { text: 'a', web: true, print: true },
    { text: 'b', web: false, print: true },
  ])
  assert.deepEqual(trackOrder(levels, ['Work', 'Nope']), ['Work', 'Education'])
})

it('lays levels out newest first, a column per track', () => {
  const web = layoutLevels(levels, { medium: 'web' })
  assert.equal(web.columns, 2)
  assert.deepEqual(web.heads, ['Education', 'Work'])
  assert.deepEqual([...web.places.entries()].map(([key, p]) => [key, p.row, p.col]), [
    ['job', 0, 1],
    ['intern', 1, 1],
    ['bsc', 2, 0],
    ['school', 3, 0],
  ])
  assert.equal(web.groundRow, 4)
  assert.deepEqual(web.transitions.map(t => t.key).sort(), [
    'bsc→job',
    'ground→intern',
    'ground→school',
    'intern→job',
    'school→bsc',
  ])
  const next = web.transitions.find(t => t.key === 'bsc→job')
  assert.deepEqual([next.top, next.bottom, next.col, next.fromCol, next.photon], [0, 2, 1, 0, true])
  // intern→job and bsc→job share the Work column over rows 0–1.
  const intern = web.transitions.find(t => t.key === 'intern→job')
  assert.notEqual(intern.lane, next.lane)
  assert.equal(web.lanes, 2)
})

it('lays out print without web-only levels', () => {
  const print = layoutLevels(levels, { medium: 'print' })
  assert.ok(!print.places.has('intern'))
  assert.equal(print.groundRow, 3)
  assert.deepEqual(print.transitions.map(t => t.key).sort(), ['bsc→job', 'ground→school', 'school→bsc'])
  assert.equal(print.lanes, 1)
})

it('merges tracks into one column on narrow screens', () => {
  const narrow = layoutLevels(levels, { medium: 'web', single: true })
  assert.equal(narrow.columns, 1)
  assert.deepEqual(narrow.heads, [])
  assert.ok(narrow.transitions.every(t => t.col === 0 && t.fromCol === 0))
})

it('ignores a next that points back in time, and can drop the ground state', () => {
  const back = normalizeLevels([
    { id: 'a', title: 'A', start: '2010' },
    { id: 'b', title: 'B', start: '2012', next: 'a' },
  ])
  const layout = layoutLevels(back, { medium: 'web', ground: false })
  assert.deepEqual(layout.transitions.map(t => t.key), ['a→b'])
  assert.equal(layout.groundRow, null)
})

it('folds tracks beyond the third into the last column', () => {
  const many = normalizeLevels(['A', 'B', 'C', 'D'].map((track, i) => ({ track, title: track, start: `${2010 + i}` })))
  const layout = layoutLevels(many, { medium: 'web' })
  assert.equal(layout.columns, 3)
  assert.deepEqual(layout.heads, ['A', 'B', 'C · D'])
  assert.equal(layout.places.get('#3').col, 2)
})

it('puts skills in one band per group, keeping their places', () => {
  assert.equal(skillLevel('expert'), 'expert')
  assert.equal(skillLevel('guru'), 'proficient')
  const { skills, groups } = normalizeSkills([
    { name: 'Vue', group: 'Web', level: 'expert' },
    'TypeScript',
    { name: 'Rust', group: 'Systems', print: false },
  ])
  assert.deepEqual(groups, ['Web', '', 'Systems'])
  assert.ok(skills[0].x > 0 && skills[0].x < 1 / 3)
  assert.ok(skills[1].x > 1 / 3 && skills[1].x < 2 / 3)
  assert.ok(skills[2].x > 2 / 3 && skills[2].x < 1)
  assert.equal(skills[2].print, false)
  // Same groups, other skills: Vue stays put.
  assert.equal(normalizeSkills([{ name: 'Vue', group: 'Web' }, 'Go', { name: 'C', group: 'Systems' }]).skills[0].x, skills[0].x)
})

it('falls back to the social links for contact', () => {
  const social = [{ name: 'GitHub', link: 'https://github.com/a', icon: 'i-x' }]
  assert.deepEqual(normalizeContacts(undefined, social), [{ name: 'GitHub', text: '', link: 'https://github.com/a', web: true, print: true }])
  assert.deepEqual(normalizeContacts(false, social), [])
  assert.deepEqual(normalizeContacts([{ name: 'Phone', text: '123', web: false }], social), [{ name: 'Phone', text: '123', link: '', web: false, print: true }])
  assert.equal(printableLink('https://www.github.com/a/'), 'github.com/a')
  assert.equal(printableLink('mailto:a@b.c'), 'a@b.c')
})
