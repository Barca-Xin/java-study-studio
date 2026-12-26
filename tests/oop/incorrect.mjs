import {verifyRectangle} from '../../src/oop/pixel-check.js'
import {createRequire} from 'node:module'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {scaffold} from '../../src/guide-model.js'
const base=path.resolve(process.env.STUDIO_ROOT||'dist/JavaLab','app')
const java=process.env.TEST_JAVA||path.join(process.env.JAVA_HOME||path.resolve('.cache/jdk8-73aaa322a40c'),'bin/java.exe')
const start=Date.now()
const p=spawn(java,['-Duser.language=en','-Duser.country=US','-Dfile.encoding=UTF-8','-Xmx256m','-cp',path.join(base,'engine')+';'+path.resolve(path.dirname(java),'../lib/tools.jar'),'IslandEngine'],{windowsHide:true,env:{...process.env,JAVA_HOME:'',PATH:process.env.SystemRoot+'\\System32'}})
p.stderr.pipe(process.stderr)
const lines=createInterface({input:p.stdout})[Symbol.asyncIterator]()
let num=0,count=0,labCount=0,labTests=0,exs=0,replays=0,fail=0
const norm=s=>String(s).replace(/\r\n?/g,'\n').split('\n').map(x=>x.trimEnd()).join('\n').trimEnd()
async function send(cmd,code,inputs=['']){
  p.stdin.write([++num,cmd,...[code,...inputs].map(s=>Buffer.from(s,'utf8').toString('base64'))].join('\t')+'\n')
  const {value}=await lines.next()
  if(!value)throw Error('No response')
  const res=JSON.parse(value)
  if(res.error)throw Error(res.error)
  assert.equal(res.id,num);return res
}
const {course:lessons}=await import('../../src/oop/index.js')
const {challenges:exams}=await import('../../src/oop/challenges.js')
const {clue,mark}=await import('../../src/coach.js')
let linesFound=0
try{
  console.log(await send('ping',''))
  for(const q of [...lessons,...exams]){
    try{
      const t=q.cases[0]
      const r=await send('trace',q.starter,[t.input])
      assert.ok(r.ok,JSON.stringify(r.diagnostics))
      const run=r.runs[0]
      assert.ok(!run.timed&&!run.limit,'starter timeout')
      assert.ok(!mark(run,t),'unexpectedly accepted on first test')
      const error=clue(q,run,t,q.starter)
      assert.ok(error.title&&error.text)
      if(error.line>0)linesFound++
      if(error.step!=null)assert.equal(run.steps[error.step]?.line,error.line,'jump does not match')
      assert.ok(!error.line||error.line<=q.starter.split('\n').length)
      if(q.id==='1.16')assert.ok(error.text.includes('60 > 60'))
      console.log('TEST',q.id,'L',error.line||'-',error.title,error.text.slice(0,72))
      count++
    } catch(e){fail++;console.error('FAIL',q.id,e.message)}
  }
}finally{p.stdin.end()}
console.log({count,linesFound,fail})
if(fail)process.exitCode=1
