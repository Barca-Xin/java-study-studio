import {course} from '../src/course.js'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const base=path.resolve(process.argv[2]||'dist/JavaLab/app')
const p=spawn(process.env.TEST_JAVA||path.join(process.env.JAVA_HOME||path.resolve('.cache/jdk8-73aaa322a40c'),'bin/java.exe'),['-Duser.language=en','-Duser.country=US','-Dfile.encoding=UTF-8','-Xmx256m','-cp',path.join(base,'engine')+';'+path.resolve(path.dirname(process.env.TEST_JAVA||path.join(process.env.JAVA_HOME||path.resolve('.cache/jdk8-73aaa322a40c'),'bin/java.exe')),'../lib/tools.jar'),'IslandEngine'],{windowsHide:true,env:{...process.env,JAVA_HOME:'',PATH:process.env.SystemRoot+'\\System32'}})
p.stderr.pipe(process.stderr)
const lines=createInterface({input:p.stdout})[Symbol.asyncIterator]()
let num=0,count=0;const runs=[]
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
  for(let q of course){
    const {src,input,output}=q.example
    assert.ok(q.points.every(p=>p.line>0))
    const r=await send('trace',src,[input]);assert.ok(r.ok,JSON.stringify(r))
    const e=r.runs[0]
    assert.ok(e.steps.length>0,JSON.stringify(e))
    assert.equal(e.exit,0,e.err)
    assert.equal(norm(e.out),output)
    const cases=await send('test',q.answer,q.cases.map(t=>t.input))
    assert.ok(cases.ok,JSON.stringify(cases))
    assert.equal(cases.runs.length,q.cases.length)
    for(let j=0;j<q.cases.length;j++){
      const t=cases.runs[j]
      assert.equal(t.exit,0,t.err)
      assert.equal(norm(t.out),q.cases[j].out);count++
    }
    const raw=await send(q.id==='4.2'?'trace':'run',q.starter,[q.cases[0].input])
    assert.ok(raw.ok,JSON.stringify(raw));assert.notEqual(norm(raw.runs[0].out),q.cases[0].out)
    console.log(q.id,q.title,e.ms,'ms',e.steps.length,'steps',q.cases.length,'cases',raw.runs[0].out.slice(0,24).trim())
    runs.push({example:e,solve:cases.runs[0],initial:raw.runs[0]})
  }
  const main=b=>'public class Main { public static void main(String[] args){\n'+b+'\n}}'
  const syntax=await send('check',main('int x=5'))
  console.log('syntax:',syntax.diagnostics[0]);assert.equal(syntax.ok,false)
  const crash=await send('trace',main('int a=0; System.out.println(1/a);'))
  assert.match(crash.runs[0].err,/ArithmeticException/)
  const loop=await send('trace',main('int i=1;\nwhile(true){i++;}'))
  console.log('loop',loop.runs[0].ms,'ms');assert.ok(loop.runs[0].timed)
  const many=await send('run',main('while(true) System.out.print("hello");'))
  assert.ok(many.runs[0].limit)
  const after=await send('trace',main('System.out.println("正常");'))
  assert.equal(norm(after.runs[0].out),'正常')
  console.log('PASS',course.length,'examples',count,'cases; diagnostics, recovery and limits')
}finally{p.stdin.end();fs.writeFileSync('tests/traces'+(process.env.TEST_VER||'')+'.json',JSON.stringify(runs,null,2))}
