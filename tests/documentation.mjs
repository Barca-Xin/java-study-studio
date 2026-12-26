import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'

const load = f => readFileSync(f, 'utf8')
const pkg = JSON.parse(load('package.json'))
const shell = JSON.parse(load('shell/package.json'))
assert.equal(pkg.version, shell.version)
assert.equal(pkg.license, shell.license)
assert.ok(load('README.md').includes('JavaStudyStudio-v' + pkg.version + '-win-x64.zip'))
assert.ok(load('CHANGELOG.md').includes('## v' + pkg.version + ' '))
const docs = [
  'README.md', 'CONTRIBUTING.md', 'SECURITY.md', 'CHANGELOG.md', 'THIRD_PARTY.md',
  'docs/ARCHITECTURE.md', 'docs/curriculum.md'
]
let links = 0
for (const file of docs) {
  const text = load(file)
  assert.doesNotMatch(text, /\b(undefined|NaN)\b/, file)
  for (const [, href] of text.matchAll(/\]\(([^)\n]+)\)/g)) {
    if (/^(?:https:\/\/|#)/.test(href)) continue
    const disk = path.resolve(path.dirname(file), decodeURIComponent(href.split('#')[0]))
    assert.ok(!path.relative(process.cwd(), disk).startsWith('..') && existsSync(disk), file + ' → ' + href)
    links++
  }
  for (const [, command] of text.matchAll(/npm run ([a-z]+(?::[a-z]+)*)/g)) {
    assert.ok(pkg.scripts[command], file + ' → ' + command)
  }
}
console.log('PASS', links, 'local documentation links, npm scripts and version metadata')
