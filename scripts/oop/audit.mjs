import {course,books,catalog} from '../../src/oop/index.js'
import {challenges} from '../../src/oop/challenges.js'
import {classVersions} from '../../src/oop/versions.js'
import {scaffold} from '../../src/guide-model.js'
import {strict as assert} from 'node:assert'
import fs from 'node:fs'
import path from 'node:path'
import exp from '../../shell/export.cjs'
import crypto from 'node:crypto'
const all=q=>q.flatMap(c=>c.guide.steps)
const sum=(q,read)=>q.reduce((n,c)=>n+read(c),0)
function stats(q){
 const steps=all(q),labs=steps.filter(s=>s.type==='lab'),text=steps.map(s=>s.body).join('')
 return {lessons:q.length,required:q.filter(x=>!x.ref.optional).length,steps:steps.length,
     choices:steps.filter(s=>s.type==='choose').length,predictions:steps.filter(s=>s.type==='write').length,run:steps.filter(s=>s.live).length,
     labs:labs.length,labCases:sum(labs,s=>s.cases.length),cases:sum(q,c=>c.tests.length),words:sum(q,c=>c.words.length),
     faq:sum(q,c=>c.guide.faq.length),minutes:sum(q,c=>c.time),han:(text.match(/\p{Script=Han}/gu)||[]).length,
     stepsAvg:Math.round(text.length/q.length)}
}
const totals={...stats(course),challenges:challenges.length,challengeCases:sum(challenges,c=>c.cases.length),versions:classVersions.length,chapters:books.length}
const ids=course.map(c=>c.id)
assert.deepEqual(ids,catalog.map(c=>c.id))
assert.equal(course.length,87)
assert.equal(totals.required,79)
assert.equal(challenges.length,10)
const exercised=[...course,...challenges,...classVersions.flatMap(x=>[x.classic,x.modern])]
assert.equal(new Set(exercised.map(q=>q.id)).size,exercised.length)
for(const task of exercised){
 if(task.link)assert.ok(ids.includes(task.link),'link '+task.id)
 assert.ok(task.starter!==task.answer&&task.cases.length>=1&&task.cases.length<=8,task.id)
 for(const code of [task.starter,task.answer]){
   exp.split(code)
   assert.ok(!/⟦|⟧|¦|__EDIT__|EDITBEGIN|\uFFFD/.test(code)&&code.length<64000,'Bad code '+task.id)
 }
 for(const c of task.cases){
   assert.ok(typeof c.input==='string'&&typeof c.out==='string'&&c.what,task.id)
   if(task.textFile)assert.equal(typeof c.file,'string')
 }
}
for(const [j,b] of books.entries()){
 const items=course.filter(q=>q.ch===j+1)
 assert.equal(items.length,b.lessons.length)
 assert.equal(challenges[j].ch,j+1)
}
for(const c of course){
 const steps=c.guide.steps,lab=steps.filter(s=>s.type==='lab')
 assert.ok(c.guide.model.length>=30&&lab.length>=2&&steps.filter(s=>s.live).length>=2&&c.guide.faq.length>=2,c.id)
 assert.ok(sum(steps,s=>s.body.length)>=1400&&c.words.length>=3&&c.edits.length,c.id)
 assert.ok(c.edits.every(i=>i>0&&i<=c.starter.split('\n').length),c.id)
 for(const step of steps){
   assert.ok((step.body.match(/\p{Script=Han}/gu)||[]).length>=42,c.id+' '+step.title)
   if(step.show?.heads)assert.ok(step.show.rows.every(row=>row.length===step.show.heads.length),c.id+' 表格')
   if(step.show?.views)assert.ok(step.show.views.every(row=>row.length===4),c.id+' 动图')
   if(step.type==='lab')assert.ok(scaffold(step.solution,step).source!==scaffold(step.initial,step).source)
   for(const p of step.body.split(/(?<!\|)\|(?!\|)/))assert.ok(p.split('~').length%2===1, 'Inline code '+c.id+' '+p.slice(0,36))
 }
}
const sums=books.map(({title},i)=>({chapter:i+1,title,...stats(course.filter(c=>c.ch===i+1))}))
const evidence={totals,chapters:sums,courseHash:crypto.createHash('sha256').update(JSON.stringify(exercised)).digest('hex')}
if(process.argv.includes('--json'))console.log(JSON.stringify(evidence,null,2))
else console.log('基础精讲课程检查通过',totals)
