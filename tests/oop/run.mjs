import {verifyRectangle} from '../../src/oop/pixel-check.js'
import {createRequire} from 'node:module'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {scaffold} from '../../src/guide-model.js'
const challenges=process.env.CHALLENGE?(await import("../../src/oop/challenges.js")).challenges:[]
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
async function check(src,cases,ctx,trace=false,starter=false){
  const res=await send(trace?(cases.length>1?'test':'trace'):'run',src,cases.map(c=>c[0]))
  if(!res.ok)throw Error(ctx+' '+JSON.stringify(res.diagnostics)+'\n'+src)
  if(res.runs.length!==cases.length)throw Error(ctx+' missing tests '+JSON.stringify(res.runs.map(({out,err,exit,timed,limit,ms})=>({out,err,exit,timed,limit,ms}))).slice(0,1000))
  if(trace&&!res.runs[0].steps.length)throw Error(ctx+' missing trace '+JSON.stringify(res.runs[0]))
  if(starter){
    if(res.runs[0].exit===0&&norm(res.runs[0].out)===norm(cases[0][1]))console.log('CHECK STARTER',ctx)
    return
  }
  res.runs.forEach((t,j)=>{
    if(t.exit||t.timed||t.limit||norm(t.out)!==norm(cases[j][1]))throw Error(ctx+' '+JSON.stringify(cases[j])+' '+JSON.stringify({...t,steps:t.steps?.length}).slice(0,1400)+'\n'+src)
    if(/"preview\.png"/.test(src)&&!t.preview)throw Error(ctx+" missing rendered PNG "+t.previewError)
    if(/"mydata\.bin"/.test(src)&&!(t.binaryBytes>0))throw Error(ctx+" missing mydata.bin")
    if(ctx==='10.4 answer'){
      const {PNG}=createRequire(import.meta.url)('pngjs')
      assert.equal(verifyRectangle(PNG.sync.read(Buffer.from(t.preview,'base64')),cases[j][0]),'')
    }
    if(cases[j][4]!=null&&norm(t.lessonText??t.file)!==norm(cases[j][4]))throw Error(ctx+' file: expected '+cases[j][4]+' got '+(t.lessonText??t.file))
  })
}
const ids=process.env.CHALLENGE?challenges.map(c=>c.id):process.argv.length>2?process.argv.slice(2):fs.readdirSync('src/oop').filter(f=>/^\d+\.\d+\.js$/.test(f)).map(f=>f.slice(0,-3)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}))
try{
 console.log('Testing',await send('ping',''))
 for(const id of ids){
   if(process.env.CHALLENGE){
     const c=challenges.find(x=>x.id===id)
     try{
       const draft=await send('check',c.starter)
       if(!draft.ok)throw Error('挑战初稿 '+JSON.stringify(draft.diagnostics))
       await check(c.answer,c.cases.map(t=>[t.input,t.out,t.what,t.tip,t.file]),id+' challenge',true)
       count+=c.cases.length;exs++
     }catch(e){fail++;console.log('FAIL challenge',id,e.message)}
     continue
   }
   const q=(await import('../../src/oop/'+id+'.js')).default
   const guide=q.guide
   try{
     if(!process.env.DEPTH_ONLY){
     await check(q.example.src,[[q.example.input,q.example.output]],id+' EX',true);exs++
     await check(q.answer,q.tests,id+' answer',true);count+=q.tests.length
     if(!process.env.SKIP_STARTERS&&!q.brokenStarter)await check(q.starter,q.tests.slice(0,1),id+' start',false,true)
     }
     for(const [j,l] of guide.steps.entries()){
       if(l.live){await check(l.live.source,[[l.live.input,l.want]],id+' live '+(j+1),true);replays++}
       if(l.type!=='lab'||process.env.DEPTH_ONLY&&!l.deeper)continue
       await check(scaffold(l.solution,l).source,l.cases,id+' lab '+(j+1),l.cases.length>1)
       labCount++;labTests+=l.cases.length
       if(!process.env.SKIP_STARTERS&&l.initial){
         const draft=await send('check',scaffold(l.initial,l).source)
         if(!draft.ok)console.log('LAB START '+id+' '+(j+1)+' '+draft.diagnostics.map(d=>d.msg).join(' '))
       }
     }
     console.log('OK',id,q.title,((Date.now()-start)/1000).toFixed(1))
   }catch(e){fail++;console.error('FAIL',id,e.message)}
 }
}finally{p.stdin.end()}
console.log(JSON.stringify({lessons:ids.length,exs,count,labCount,labTests,replays,fail}))
if(fail)process.exitCode=1
