import assert from 'node:assert/strict'
import { it } from 'node:test'
import { pageCommentSetting, showsComments } from '../theme/composables/comment.ts'

it('reads comment, then comments', () => {
  assert.equal(pageCommentSetting({}), undefined)
  assert.equal(pageCommentSetting({ comment: false }), false)
  assert.equal(pageCommentSetting({ comments: false }), false)
  assert.equal(pageCommentSetting({ comment: true, comments: false }), true)
  assert.equal(pageCommentSetting({ comment: 'no', comments: false }), false)
})

it('needs the site switch and no page opt-out', () => {
  assert.equal(showsComments(false, {}), false)
  assert.equal(showsComments(undefined), false)
  assert.equal(showsComments(true), true)
  assert.equal(showsComments(true, { comments: false }), false)
  assert.equal(showsComments(true, { comment: false }), false)
  assert.equal(showsComments(false, { comment: true }), false)
})
