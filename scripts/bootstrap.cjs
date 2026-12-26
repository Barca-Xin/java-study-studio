'use strict'

// Developer tools and runtime dependencies are staged locally and never committed.
// A trusted JDK 8 is needed to compile JavaCompiler + JDI with the Java 8 API.
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const { execFileSync } = require('node:child_process')

const root = path.resolve(__dirname, '..')
const cache = path.join(root, '.cache')
const engine = path.join(root, 'dist', 'JavaLab', 'app', 'engine')
const ui = path.join(root, 'dist', 'JavaLab', 'app', 'ui')
const version = '45.8.2'
const libs = [
  {
    name: 'hsqldb-2.7.4-jdk8.jar',
    url: 'https://repo.maven.apache.org/maven2/org/hsqldb/hsqldb/2.7.4/hsqldb-2.7.4-jdk8.jar',
    sha: 'ef5aadd0e7456bee48828b5e4655645ac306f937a7ec47e31e3fa3507c29b846'
  },
  {
    name: 'gson-2.13.2.jar',
    url: 'https://repo.maven.apache.org/maven2/com/google/code/gson/gson/2.13.2/gson-2.13.2.jar',
    sha: 'dd0ce1b55a3ed2080cb70f9c655850cda86c206862310009dcb5e5c95265a5e0'
  }
]
const electron = {
  name: 'electron-v' + version + '-win32-x64.zip',
  url: 'https://github.com/electron/electron/releases/download/v' + version + '/electron-v' + version + '-win32-x64.zip',
  sha: '995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3'
}
const compiler = {
  name: 'corretto-8.514.01.1-win64.zip',
  url: 'https://corretto.aws/downloads/resources/8.514.01.1/amazon-corretto-8.514.01.1-windows-x64-jdk.zip',
  sha: '73aaa322a40c9a9786075618e16384e3cadd83ef9c264ae48cf1afbd4b5f549c'
}
const mkdir = folder => fs.mkdirSync(folder, { recursive: true })
const ok = (file, sha) => fs.existsSync(file) && crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex') === sha
const run = (bin, args) => execFileSync(bin, args, { cwd: root, stdio: 'inherit', windowsHide: true })
function obtain({ name, url, sha }, directory = cache) {
  const target = path.join(directory, name)
  if (ok(target, sha)) return target
  if (fs.existsSync(target)) throw new Error('SHA-256 不符，请核对文件后再重试，未覆盖原文件 ' + target)
  if (process.env.STUDIO_OFFLINE === '1') throw new Error('离线构建缺少 ' + name)
  const part = target + '.' + process.pid + '.part'
  console.log('下载 ' + name)
  try {
    run('curl.exe', ['--fail', '--silent', '--show-error', '--location', '--proto', '=https', '--proto-redir', '=https',
      '--connect-timeout', '30', '--max-time', '900', '--retry', '3', '--output', part, url])
    if (!ok(part, sha)) throw new Error('下载校验失败 ' + name)
    fs.renameSync(part, target)
  } finally {
    if (fs.existsSync(part)) fs.unlinkSync(part)
  }
  return target
}
function unpack(pkg, subdir, strip = false) {
  const dir = path.join(cache, subdir)
  const signature = path.join(dir, '.sha256')
  if (fs.existsSync(signature) && fs.readFileSync(signature, 'utf8') === pkg.sha) return dir
  const archive = obtain(pkg)
  mkdir(dir)
  run('tar.exe', ['-xf', archive, ...(strip ? ['--strip-components', '1'] : []), '-C', dir])
  fs.writeFileSync(signature, pkg.sha)
  return dir
}
function hasJdk8(home) {
  return home && fs.existsSync(path.join(home, 'lib', 'tools.jar')) &&
    fs.existsSync(path.join(home, 'bin', 'javac.exe')) && fs.existsSync(path.join(home, 'bin', 'java.exe'))
}
function buildJdk() {
  if (process.env.BUILD_JDK8) return path.resolve(process.env.BUILD_JDK8)
  if (hasJdk8(process.env.JAVA_HOME)) return path.resolve(process.env.JAVA_HOME)
  return path.join(cache, 'jdk8-' + compiler.sha.slice(0, 12))
}
function stage() {
  if (process.platform !== 'win32' || process.arch !== 'x64') {
    throw new Error('桌面版的构建目标为 Windows x64。在其他平台可先运行 npm test 检查课程。')
  }
  mkdir(cache)
  mkdir(engine)
  mkdir(ui)
  mkdir(path.join(root, 'preview', 'oop'))
  for (const jar of libs) obtain(jar, path.join(root, 'assets/lib'))
  if (!process.env.BUILD_JDK8 && !hasJdk8(process.env.JAVA_HOME)) {
    unpack(compiler, 'jdk8-' + compiler.sha.slice(0, 12), true)
  }
  if (!hasJdk8(buildJdk())) throw new Error('BUILD_JDK8 应为包含 lib/tools.jar 和 bin/javac.exe 的完整 JDK 8 根目录。')
  const runtime = unpack(electron, 'electron-' + version)
  // Only the Electron runtime and its licences are redistributed. The default demo is excluded.
  const ignore = new Set(['.sha256', 'default_app.asar'])
  fs.cpSync(runtime, ui, { recursive: true, force: true, filter: f => !ignore.has(path.basename(f)) })
  console.log('已准备 Electron ' + version + '、JDK 8 编译工具和两份课堂库。')
}
if (require.main === module) {
  try { stage() } catch (err) { console.error(err.message); process.exitCode = 1 }
}
module.exports = { root, cache, ui, engine, buildJdk, libs, electron, compiler }
