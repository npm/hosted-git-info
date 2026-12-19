const { test } = require('node:test')
const assert = require('node:assert')
const HostedGit = require('..')
const parseUrl = require('../lib/parse-url.js')

test('can parse git+ssh urls', async () => {
  // https://github.com/npm/cli/issues/5278
  const u = 'git+ssh://git@abc:frontend/utils.git#6d45447e0c5eb6cd2e3edf05a8c5a9bb81950c79'
  assert.ok(parseUrl(u))
  assert.ok(HostedGit.parseUrl(u))
})

test('can parse file urls', async () => {
  // https://github.com/npm/cli/pull/5758#issuecomment-1292753331
  const u = 'file:../../../global-prefix/lib/node_modules/@myscope/bar'
  assert.ok(parseUrl(u))
  assert.ok(HostedGit.parseUrl(u))
})

test('can parse custom urls', async () => {
  const u = 'foobar://user:host@path'
  assert.ok(parseUrl(u, {}))
  assert.strictEqual(parseUrl(u, {}).protocol, 'foobar:')
  assert.ok(HostedGit.parseUrl(u))
})

test('shortcut schemes are case-insensitive', () => {
  const cases = [
    ['GITHUB:SomeOrg/SomeRepo#Main', {
      type: 'github',
      user: 'SomeOrg',
      project: 'SomeRepo',
      committish: 'Main',
      default: 'shortcut',
    }, 'git+https://github.com/SomeOrg/SomeRepo.git#Main'],
    ['Github:SomeOrg/SomeRepo#Main', {
      type: 'github',
      user: 'SomeOrg',
      project: 'SomeRepo',
      committish: 'Main',
      default: 'shortcut',
    }, 'git+https://github.com/SomeOrg/SomeRepo.git#Main'],
    ['GITLAB:SomeGroup/SomeRepo#Main', {
      type: 'gitlab',
      user: 'SomeGroup',
      project: 'SomeRepo',
      committish: 'Main',
      default: 'shortcut',
    }, 'git+https://gitlab.com/SomeGroup/SomeRepo.git#Main'],
    ['BITBUCKET:SomeOrg/SomeRepo#Main', {
      type: 'bitbucket',
      user: 'SomeOrg',
      project: 'SomeRepo',
      committish: 'Main',
      default: 'shortcut',
    }, 'git+https://bitbucket.org/SomeOrg/SomeRepo.git#Main'],
    ['SOURCEHUT:~SomeUser/SomeRepo#Main', {
      type: 'sourcehut',
      user: '~SomeUser',
      project: 'SomeRepo',
      committish: 'Main',
      default: 'shortcut',
    }, 'https://git.sr.ht/~SomeUser/SomeRepo#Main'],
    ['GIST:SomeUser/SomeGist#Main', {
      type: 'gist',
      user: 'SomeUser',
      project: 'SomeGist',
      committish: 'Main',
      default: 'shortcut',
    }, 'git+https://gist.github.com/SomeGist.git#Main'],
    ['GIST:feedbeef', {
      type: 'gist',
      user: null,
      project: 'feedbeef',
      committish: null,
      default: 'shortcut',
    }, 'git+https://gist.github.com/feedbeef.git'],
  ]
  for (const [spec, expected, https] of cases) {
    const parsed = HostedGit.fromUrl(spec)
    assert.ok(parsed, spec)
    for (const [key, value] of Object.entries(expected)) {
      assert.strictEqual(parsed[key], value, `${spec} (${key})`)
    }
    assert.strictEqual(parsed.https(), https, `${spec} https()`)
  }
})

test('mixed-case non-shortcut schemes keep their existing behavior', () => {
  const cases = [
    ['Git+SSH://github.com/SomeOrg/SomeRepo.git#Main', 'sshurl', 'git+ssh://git@github.com/SomeOrg/SomeRepo.git#Main'],
    ['Git+SSH://GitHub.com/SomeOrg/SomeRepo.git#Main', 'sshurl', 'git+ssh://git@github.com/SomeOrg/SomeRepo.git#Main'],
    ['Git+HTTPS://github.com/SomeOrg/SomeRepo.git#Main', 'https', 'git+https://github.com/SomeOrg/SomeRepo.git#Main'],
    ['Git+HTTPS://GitHub.com/SomeOrg/SomeRepo.git#Main', 'https', 'git+https://github.com/SomeOrg/SomeRepo.git#Main'],
    ['GIT+SSH://github.com/SomeOrg/SomeRepo.git#Main', 'sshurl', 'git+ssh://git@github.com/SomeOrg/SomeRepo.git#Main'],
    ['SSH://git@github.com/SomeOrg/SomeRepo.git#Main', 'sshurl', 'git+ssh://git@github.com/SomeOrg/SomeRepo.git#Main'],
    ['HTTPS://github.com/SomeOrg/SomeRepo.git#Main', 'https', 'git+https://github.com/SomeOrg/SomeRepo.git#Main'],
  ]
  for (const [spec, expectedDefault, expectedString] of cases) {
    const parsed = HostedGit.fromUrl(spec)
    assert.ok(parsed, spec)
    assert.strictEqual(parsed.user, 'SomeOrg', `${spec} user`)
    assert.strictEqual(parsed.project, 'SomeRepo', `${spec} project`)
    assert.strictEqual(parsed.committish, 'Main', `${spec} committish`)
    assert.strictEqual(parsed.default, expectedDefault, `${spec} default`)
    assert.strictEqual(parsed.toString(), expectedString, `${spec} toString()`)
  }
})
