import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import path from 'node:path'
import {createInterface} from 'node:readline'
import {J} from '../src/next/shared.js'
const base=path.resolve(process.env.STUDIO_ROOT||'dist/JavaLab','app')
const java=process.env.TEST_JAVA||path.join(process.env.JAVA_HOME||path.resolve('.cache/jdk8-73aaa322a40c'),'bin/java.exe')
const p=spawn(java,['-Duser.language=en','-Dfile.encoding=UTF-8','-cp',path.join(base,'engine')+';'+path.resolve(path.dirname(java),'../lib/tools.jar'),'IslandEngine'],{windowsHide:true})
p.stderr.pipe(process.stderr)
const lines=createInterface({input:p.stdout})[Symbol.asyncIterator]()
async function ask(cmd,code,inputs=['']){
  p.stdin.write(['1',cmd,...[code,...inputs].map(s=>Buffer.from(s).toString('base64'))].join('\t')+'\n')
  const {value}=await lines.next()
  if(!value)throw Error('engine exited')
  return JSON.parse(value)
}
async function tested(src,cmd='trace',params=['']){
  const r=await ask(cmd,src,params)
  assert.ok(r.ok,JSON.stringify(r));let t=r.runs[0]
  assert.ok(t.exit===0&&!t.limit&&!t.timed,t.err);return t
}
try{
 const info=await ask('ping','')
 console.log(info.version)
 const pathCode=J(`Path p = Paths.get(System.getProperty("lab.dir", "."), "inventory.txt");
if (Files.exists(p)) {
    System.out.println(Files.readAllLines(p, StandardCharsets.UTF_8).get(0));
} else {
    System.out.println("FIRST");
}
Files.write(p, Arrays.asList(in.nextLine()), StandardCharsets.UTF_8);`,'','','throws')
 const r=await tested(pathCode,'persist',['苹果 4'])
 assert.equal(r.out.trim(),'FIRST')
 assert.equal(r.file.trim(),'苹果 4')
 const t=await tested(pathCode,'persist',['second',r.file])
 assert.equal(t.out.trim(),'苹果 4')
 assert.equal(t.file.trim(),'second')
 const fresh=await tested(pathCode,'run',['hello'])
 assert.equal(fresh.out.trim(),'FIRST')
 const obj=J(`A a = new A();
A b = a;
A c = new A();
b.x = 73;
System.out.println(a.get());`,'',`// file: A.java
public class A {
    int x;
    public int get() {
        return x;
    }
}`)
 const test=await tested(obj)
 assert.equal(test.out.trim(),'73')
 assert.ok(test.steps.some(s=>s.file==='A.java'&&obj.split('\n')[s.line-1].includes('return x;')))
 const j=test.steps.find(s=>s.vars.b&&s.vars.c)
 assert.ok(j&&j.vars.a===j.vars.b&&j.vars.a!==j.vars.c,JSON.stringify(test))
 const err=await ask('check',obj.replace('return x;','return y;'))
 assert.ok(!err.ok&&err.diagnostics[0].file==='A.java'&&obj.split('\n')[err.diagnostics[0].line-1].includes('return x;'),JSON.stringify(err))
 const map=await tested(J(`Map<String,Integer> inventory = new LinkedHashMap<>();
inventory.put("TEA", 7);
inventory.put("B", 9);
Set<String> codes = new LinkedHashSet<>();
codes.add("Tea");
System.out.println(inventory.get("B"));`))
 const vs=map.steps.at(-1).vars
 console.log(j.vars,vs)
 assert.ok(vs.inventory.includes('"TEA"=7')&&vs.codes.includes('"Tea"'),JSON.stringify(vs))
 let ass=await ask('trace',J('assert 1 == 2 : "TEST";'))
 assert.match(ass.runs[0].err,/AssertionError/)
 console.log('PASS disk I/O, cross-run snapshot, isolation, multi-file stepping/diagnostics, identity, map, set, assertions')
}finally{p.stdin.end()}
