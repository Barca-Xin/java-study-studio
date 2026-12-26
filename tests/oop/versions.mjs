import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {classVersions as versionPairs} from '../../src/oop/versions.js'
const base=path.resolve(process.env.STUDIO_ROOT||'dist/JavaLab','app','engine')
const jdk=v=>process.env['JDK_'+v+'_HOME']||process.env.JAVA_HOME||path.resolve('.cache/jdk8-73aaa322a40c')
const norm=s=>String(s).replaceAll('\r','').trimEnd()
async function test(v){
 const home=jdk(v)
 const p=spawn(path.resolve(home,'bin/java.exe'),['-Duser.language=en','-Dfile.encoding=UTF-8','-cp',base+';'+path.resolve(home,'lib/tools.jar'),'IslandEngine'],{windowsHide:true})
 const r=createInterface({input:p.stdout})[Symbol.asyncIterator]()
 let i=0,total=0,count=0
 const send=async(cmd,src,inputs=[])=>{
    p.stdin.write([++i,cmd,...[src,...inputs].map(s=>Buffer.from(s).toString('base64'))].join('\t')+'\n')
    const response=JSON.parse((await r.next()).value)
    assert.equal(response.id,i)
    return response
 }
 try{
   assert.equal((await send('ping','')).major,v)
   for(const pair of versionPairs){
    for(const q of [pair.classic,pair.modern]){
      if(q.modern&&q.level>v)continue
      const initial=await send('check',q.starter)
      assert.ok(initial.ok,q.id+' starter: '+JSON.stringify(initial.diagnostics))
      const result=await send('test',q.answer,q.cases.map(c=>c.input))
      assert.ok(result.ok,q.id+': '+JSON.stringify(result.diagnostics))
      assert.ok(result.runs[0].steps.length,q.id+' no trace '+JSON.stringify(result.runs[0]).slice(-800))
      for(const [n,t] of q.cases.entries()){
         const run=result.runs[n]
         assert.ok(run&&!run.timed&&!run.exit&&norm(run.out)===norm(t.out),q.id+' '+n+' '+JSON.stringify([t.out,run?.out,run?.err]).slice(-850))
         count++
      }
      total++
    }
   }
   console.log('JDK '+v+' PASS '+total+' programs, '+count+' cases')
 }finally{p.stdin.end()}
}
let errors=0
for(const v of (process.argv.length>2?process.argv.slice(2).map(Number):[+(fs.readFileSync(path.join(jdk(8),'release'),'utf8').match(/JAVA_VERSION="(?:1\.)?(\d+)/)?.[1]||8)]))try{await test(v)}catch(e){errors++;console.error('JDK '+v+' failed',e.message)}
if(errors)process.exitCode=1
