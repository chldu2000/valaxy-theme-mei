import assert from 'node:assert/strict'
import { it } from 'node:test'
import { hostOf, normalizeLinks, shuffled } from '../theme/composables/links.ts'

it('reads the host of http(s) URLs only', () => {
  assert.equal(hostOf('https://www.example.com/a?b=1'), 'example.com')
  assert.equal(hostOf('http://blog.example.com:8080/'), 'blog.example.com')
  assert.equal(hostOf('javascript:alert(1)'), null)
  assert.equal(hostOf('mailto:a@b.c'), null)
  assert.equal(hostOf('/relative'), null)
  assert.equal(hostOf(''), null)
})

it('titles a link by site, then person, then host', () => {
  const [full, person, bare] = normalizeLinks([
    { url: 'https://a.example/', name: 'ann', blog: 'Ann\'s place', desc: ' hi ', avatar: 'https://a.example/a.png' },
    { url: 'https://b.example/', name: 'bob' },
    { url: 'https://www.c.example/' },
  ])
  assert.deepEqual(full, { url: 'https://a.example/', host: 'a.example', title: 'Ann\'s place', name: 'ann', desc: 'hi', avatar: 'https://a.example/a.png' })
  assert.equal(person.title, 'bob')
  assert.equal(person.name, '')
  assert.equal(bare.title, 'c.example')
})

it('drops entries without a usable URL and tolerates bad input', () => {
  assert.equal(normalizeLinks([null, 'x', {}, { url: 'ftp://x.example' }, { url: 'https://ok.example' }]).length, 1)
  assert.deepEqual(normalizeLinks(undefined), [])
  assert.deepEqual(normalizeLinks('https://example.com/links.json'), [])
})

it('shuffles a copy and keeps every item', () => {
  const items = [1, 2, 3, 4, 5]
  const out = shuffled(items, () => 0)
  assert.deepEqual(items, [1, 2, 3, 4, 5])
  assert.deepEqual([...out].sort(), items)
  assert.notDeepEqual(out, items)
})
