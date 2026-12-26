import { course, chapters } from '../src/oop/index.js'
import { course as projects, chapters as projectChapters } from '../src/course.js'
import { challenges } from '../src/oop/challenges.js'
import { challenges as projectChallenges } from '../src/challenge.js'
import fs from 'node:fs'

const clean = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replace(/~([^~]+)~/g, '`$1`').replaceAll('|', '\\|').replaceAll('\n', ' ')
function contents(title, list, names, checks, track) {
  const body = ['## ' + title, '']
  for (const [i, name] of names.entries()) {
    const rows = list.filter(c => c.ch === i + 1)
    const end = checks.find(t => t.ch === i + 1)
    body.push('### ' + (track === 'oop' ? '精讲 ' : '实战 ') + (i + 1) + '　' + name, '',
      '| 课号 | 课程 | 本节目标 | 预计分钟 |', '| --- | --- | --- | ---: |')
    for (const lesson of rows) {
      const file = track === 'oop' ? 'oop/' + lesson.id + '.js'
        : lesson.ch <= 4 ? 'course.js' : 'next/' + lesson.id + '.js'
      const label = clean(lesson.title) + (lesson.ref?.optional ? '（选学）' : '')
      body.push('| [' + lesson.id + '](../src/' + file + ') | ' + label + ' | ' +
        clean(lesson.goal) + ' | ' + lesson.time + ' |')
    }
    body.push('')
    if (end) body.push('**独立挑战**　' + clean(end.title) + '（' + end.cases.length + ' 组用例）', '')
  }
  return body
}
const text = [
  '# Java 研习室课程地图', '',
  '从 [基础精讲](#基础精讲) 或 [项目实战](#项目实战) 选一条路线。相同课号在两条路线中各有含义，搜索或反馈时请带上路线名。点击课号可以阅读对应的课程源码，其中含参考实现。', '',
  '时间为学习建议，包含读例子、预测输出和动手编程。每章末尾的独立挑战适合在隔天或一周后复习时再做。', '',
  ...contents('基础精讲', course, chapters, challenges, 'oop'),
  ...contents('项目实战', projects, projectChapters, projectChallenges, 'projects'),
  '[返回首页](../README.md)', '',
  '<!-- 由 npm run catalog 根据应用内课程生成。请在源码中修改，再重新生成。 -->', ''
].join('\n')
const output = new URL('../docs/curriculum.md', import.meta.url)
if (process.argv.includes('--check')) {
  if (fs.readFileSync(output, 'utf8').replaceAll('\r\n', '\n') !== text) {
    throw new Error('公开课表与课程内容不一致，请执行 npm run catalog')
  }
} else {
  fs.writeFileSync(output, text)
  console.log('已同步课表，共 ' + (course.length + projects.length) + ' 节课。')
}
