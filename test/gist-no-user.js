'use strict'
const { test } = require('node:test')
const assert = require('node:assert')
const HostedGit = require('..')

test('gist urls that need a user are null without one', () => {
  for (const url of ['gist:feedbeef', 'https://gist.github.com/feedbeef']) {
    const info = HostedGit.fromUrl(url)
    assert.strictEqual(info.file('a.js'), null)
    assert.strictEqual(info.file('a.js', { noGitPlus: true }), null)
    assert.strictEqual(info.edit('a.js'), null)
  }
})
