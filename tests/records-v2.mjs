import assert from 'node:assert/strict'
import {course,chapters} from '../src/course.js'
import {units,scaffold} from '../src/guide.js'
import {challenges} from '../src/challenge.js'
import {versionPairs,versionExercises} from '../src/versions.js'
import {booking} from '../src/next/booking-code.js'
import {enrollment} from '../src/next/enroll-code.js'
const exercises=[...course,...challenges,...versionExercises]
assert.equal(exercises.length,new Set(exercises.map(q=>q.id)).size)
assert.equal(chapters.length,challenges.length)
assert.equal(course.find(x=>x.id==='16.6').answer,booking)
assert.equal(course.find(x=>x.id==='15.6').answer,enrollment)
const steps=units.flatMap(u=>u.steps),labs=steps.filter(s=>s.type==='lab')
for(const [i,u] of units.entries()){
 assert.ok(u.words.length>=3&&u.words.every(w=>w.length===3&&w.every(v=>v.length)))
 assert.ok(u.steps.filter(s=>s.type==='lab').length>=2)
 assert.ok(challenges[course[i].ch-1].ch===course[i].ch)
 assert.ok(u.steps.some(s=>s.live))
 for(const [j,s] of u.steps.entries()){
   const check=(ok,v)=>assert.ok(ok,course[i].id+'/'+j+' '+v)
   if(s.type==='lab'){
     check(s.cases.length>=1&&s.cases.length<=8,'count')
     check(scaffold(s.solution,s).source.length<=64000,'source')
     check(!/__EDIT__|⟦|⟧/.test(scaffold(s.solution,s).source),'marker')
   }else if(s.type==='write'){
     check(s.want.length<260&&s.want===s.want.trim(),'answer not typeable')
   }else check(s.type==='choose'&&s.answers.filter(v=>v.ok).length===1,'choice')
 }
}
for(const q of exercises){
 const where=detail=>q.id+' '+detail
 assert.ok(q.cases.length>0&&q.cases.length<=8,where('case count'))
 assert.ok(q.answer.length<=64000&&q.starter.length<=64000&&q.answer!==q.starter,where('code'))
 assert.ok(!/[⟦⟧]|__EDIT__/.test(q.answer+q.starter),where('unexpanded code'))
 const seen=new Map()
 for(const t of q.cases){
   if(seen.has(t.input))assert.deepEqual(seen.get(t.input),[t.out,t.file],where('inconsistent expectations'))
   seen.set(t.input,[t.out,t.file])
 }
}
const sums={
  chapters:chapters.length,lessons:course.length,steps:steps.length,minutes:course.reduce((v,c)=>v+c.time,0),
  words:units.flatMap(u=>u.words).length,faq:units.flatMap(u=>u.faq).length,
  choices:steps.filter(s=>s.type==='choose').length,predictions:steps.filter(s=>s.type==='write').length,inlinePrograms:labs.length,
  live:steps.filter(s=>s.live).length,labCases:labs.flatMap(s=>s.cases).length,workCases:course.flatMap(c=>c.cases).length,
  challenges:challenges.length,challengeCases:challenges.flatMap(c=>c.cases).length,pairs:versionPairs.length
}
console.log('项目实战课程检查通过', sums)
