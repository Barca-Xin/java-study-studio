import {spawnSync} from 'node:child_process'
import path from 'node:path'
import fs from 'node:fs'
import {createRequire} from 'node:module'

const { buildJdk } = createRequire(import.meta.url)('./bootstrap.cjs')
const java = process.env.TEST_JAVA || path.join(process.env.JAVA_HOME || buildJdk(),'bin','java.exe')
if (!fs.existsSync(java)) throw new Error('先运行 npm run build，或将 JAVA_HOME 指向要测试的 JDK。')
const env={...process.env,TEST_JAVA:java,JAVA_HOME:path.resolve(path.dirname(java),'..')}
for(const name of ['FULL_COURSE','CHALLENGE','SKIP_STARTERS','DEPTH_ONLY'])delete env[name]
const run=(file,args=[],vars={})=>{
  const ret=spawnSync(process.execPath,[file,...args],{stdio:'inherit',env:{...env,...vars},windowsHide:true})
  if(ret.error)throw ret.error
  if(ret.status!==0)process.exit(ret.status||1)
}
const full=process.argv.includes('--all')
run('tests/oop/run.mjs',full?[]:['1.1','1.16','2.8','3.6','7.3','8.8','9.4','9.6','10.4'])
run('tests/advanced.mjs',full?[]:['1.1','7.2','12.7','15.6','16.6'],full?{FULL_COURSE:'1'}:{})
if(full){
  run('tests/oop/run.mjs',[],{CHALLENGE:'1'})
  run('tests/advanced.mjs',[],{CHALLENGE:'1'})
  run('tests/oop/versions.mjs')
  run('tests/oop/incorrect.mjs')
}
