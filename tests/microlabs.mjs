import {units,scaffold} from '../src/guide.js'
import {spawn} from 'node:child_process'
import path from 'node:path'
import {createInterface} from 'node:readline'
import assert from 'node:assert/strict'
const java=process.env.TEST_JAVA||path.join(process.env.JAVA_HOME||path.resolve('.cache/jdk8-73aaa322a40c'),'bin/java.exe')
const cp=path.resolve(process.argv[2]||'dist/JavaLab/app','engine')+';'+path.resolve(path.dirname(java),'../lib/tools.jar')
const p=spawn(java,['-Duser.language=en','-Duser.country=US','-Dfile.encoding=UTF-8','-Xmx256m','-cp',cp,'IslandEngine'],{windowsHide:true,env:{...process.env,JAVA_HOME:'',PATH:process.env.SystemRoot+'\\System32'}})
p.stderr.pipe(process.stderr)
const lines=createInterface({input:p.stdout})[Symbol.asyncIterator]()
let num=0,count=0,ex=0
const norm=s=>s.replaceAll('\r','').trimEnd()
async function send(cmd,code,inputs=['']){
  p.stdin.write([++num,cmd,...[code,...inputs].map(s=>Buffer.from(s).toString('base64'))].join('\t')+'\n')
  const {value}=await lines.next()
  if(!value)throw Error('No response')
  const res=JSON.parse(value)
  assert.ok(!res.error,res.error)
  assert.equal(res.id,num)
  return res
}
try{
 for(const step of units.flatMap(u=>u.steps)){
   if(step.type!=='lab')continue
   const {source}=scaffold(step.solution,step)
   const data=await send(step.cases.length===1?'run':'test',source,step.cases.map(([input])=>input))
   assert.ok(data.ok,JSON.stringify(data))
   step.cases.forEach((t,i)=>{
     assert.equal(data.runs[i].exit,0,data.runs[i].err)
     assert.equal(norm(data.runs[i].out),t[1],step.title)
     count++
   })
   ex++
 }
 console.log('PASS '+ex+' guided coding steps, '+count+' tests')
}finally{p.stdin.end()}
