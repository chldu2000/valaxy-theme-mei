import assert from 'node:assert/strict'
import { it } from 'node:test'
import { normalizePath, resolveZone } from '../theme/composables/zone.ts'

const field = {
  matter: { link: '/projects' },
  energy: { link: '/about/' },
  information: { link: '/archives' },
}

it('normalizes trailing slashes, .html and index', () => {
  assert.equal(normalizePath('/about/'), '/about')
  assert.equal(normalizePath('/about.html'), '/about')
  assert.equal(normalizePath('/posts/index.html'), '/posts')
  assert.equal(normalizePath('/?a=1#b'), '')
})

it('matches field links as landing pages and their sub-paths', () => {
  assert.deepEqual(resolveZone('/projects', { field }), { key: 'matter', root: true })
  assert.deepEqual(resolveZone('/about', { field }), { key: 'energy', root: true })
  assert.deepEqual(resolveZone('/projects/valaxy/', { field }), { key: 'matter', root: false })
  assert.deepEqual(resolveZone('/projectsx', { field }), { key: null, root: false })
})

it('puts blog layouts in information and leaves other pages alone', () => {
  assert.deepEqual(resolveZone('/posts/hello', { field, layout: 'post' }), { key: 'information', root: false })
  assert.deepEqual(resolveZone('/tags', { field, layout: 'tags' }), { key: 'information', root: false })
  assert.deepEqual(resolveZone('/links', { field, layout: 'links' }), { key: 'information', root: false })
  assert.deepEqual(resolveZone('/', { field, layout: 'home' }), { key: null, root: false })
  assert.deepEqual(resolveZone('/work/x', { field, layout: 'project' }), { key: 'matter', root: false })
  assert.deepEqual(resolveZone('/cv', { field, layout: 'resume' }), { key: 'energy', root: false })
  assert.deepEqual(resolveZone('/links', { field }), { key: null, root: false })
})

it('lets frontmatter choose or opt out', () => {
  assert.deepEqual(resolveZone('/links', { field, zone: 'energy' }), { key: 'energy', root: false })
  assert.deepEqual(resolveZone('/projects', { field, zone: 'matter' }), { key: 'matter', root: true })
  assert.deepEqual(resolveZone('/posts/x', { field, zone: false, layout: 'post' }), { key: null, root: false })
})

it('ignores external links, the homepage link and the longest prefix wins', () => {
  assert.deepEqual(resolveZone('/', { field: { matter: { link: '/' } } }), { key: null, root: false })
  assert.deepEqual(resolveZone('/x', { field: { matter: { link: 'https://example.com/x' } } }), { key: null, root: false })
  assert.deepEqual(
    resolveZone('/blog/projects/a', { field: { information: { link: '/blog' }, matter: { link: '/blog/projects' } } }),
    { key: 'matter', root: false },
  )
})
