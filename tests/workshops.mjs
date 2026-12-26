// Exercise generated projects in a private scratch tree. Do not run a learner's copies.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'

assert.equal(process.platform, 'win32', '工程实验提供的是 Windows 命令脚本')
const env = { ...process.env }
const pathKey = Object.keys(env).find(k => k.toUpperCase() === 'PATH') || 'PATH'
if (env.JAVA_HOME) env[pathKey] = path.join(env.JAVA_HOME, 'bin') + path.delimiter + (env[pathKey] || '')
const run = (command, args, cwd) => execFileSync(command, args, {
  cwd, env, windowsHide: true, timeout: 90000, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']
})
const release = run('javac.exe', ['-version'], process.cwd())
const major = Number(release.match(/javac\s+(?:1\.)?(\d+)/)?.[1])
assert.ok(major >= 21, '请使用 JDK 21 或以上完整版本执行全部工程实验')
const parent = path.resolve('.cache')
fs.mkdirSync(parent, { recursive: true })
const scratch = fs.mkdtempSync(path.join(parent, 'projects-'))
let n = 0
try {
  run(process.execPath, ['scripts/materials.mjs', scratch], process.cwd())
  const home = path.join(scratch, '工程实验')
  const parts = fs.readdirSync(home, { withFileTypes: true }).filter(f => f.isDirectory())
  assert.equal(parts.length, 14)
  const jobs = fs.readdirSync(home, { recursive: true, withFileTypes: true }).filter(f =>
    f.isFile() && ['check.cmd','check-http.cmd'].includes(f.name) && !f.parentPath.includes('起步工程')
  ).sort((a, b) => a.parentPath.localeCompare(b.parentPath, 'zh-CN') || a.name.localeCompare(b.name))
  for (const job of jobs) {
    const label = path.relative(home, path.join(job.parentPath, job.name))
    try {
      run(process.env.ComSpec || 'cmd.exe', ['/d','/c',job.name], job.parentPath)
      console.log('PASS', label)
      n++
    } catch (e) {
      console.error('FAIL', label, String(e.stdout || '').slice(-1200), String(e.stderr || '').slice(-1200))
      process.exitCode = 1
    }
  }
  assert.ok(jobs.length >= 19, '缺少工程验收脚本')
  assert.equal(n, jobs.length)
  console.log('PASS', n, 'workshop checks on JDK', major)
} finally {
  if (path.dirname(scratch) === parent && /^projects-[\w-]+$/.test(path.basename(scratch))) {
    fs.rmSync(scratch, { recursive: true, force: true, maxRetries: 3 })
  }
}
