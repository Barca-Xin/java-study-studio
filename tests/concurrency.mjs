import {J} from '../src/next/shared.js'
import {spawn} from 'node:child_process'
import path from 'node:path'
import {createInterface} from 'node:readline'
const java=process.env.TEST_JAVA||path.join(process.env.JAVA_HOME||path.resolve('.cache/jdk8-73aaa322a40c'),'bin/java.exe')
const p=spawn(java,['-Duser.language=en','-Xmx256m','-cp',path.resolve('dist/JavaLab/app/engine')+';'+path.resolve(path.dirname(java),'../lib/tools.jar'),'IslandEngine'],{windowsHide:true})
p.stderr.pipe(process.stderr)
const lines=createInterface({input:p.stdout})[Symbol.asyncIterator]()
const src=J(`ExecutorService pool = Executors.newFixedThreadPool(2);
try {
    Future<Integer> f = pool.submit(() -> 7);
    System.out.println(f.get());
} finally {
    pool.shutdown();
}`,'','','checked')
for(const cmd of ['run','trace']){
 p.stdin.write(['1',cmd,Buffer.from(src).toString('base64'),''].join('\t')+'\n')
 const r=JSON.parse((await lines.next()).value)
 const t=r.runs?.[0]
 console.log(java,cmd,r.ok,r.error||'',r.diagnostics,t?.exit,t?.out,t?.err?.slice(0,800),t?.timed,t?.steps?.length)
}
p.stdin.end()
