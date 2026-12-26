import {execFileSync} from 'node:child_process'
import path from 'node:path'
import fs from 'node:fs'
const dest = path.resolve(process.argv[2] || 'dist/JavaLab')
fs.mkdirSync(dest, {recursive:true})
for(const source of ['scripts/handbook.mjs','scripts/oop/handbook.mjs','scripts/workshop.mjs','scripts/oop/workshop.mjs']){
  execFileSync(process.execPath,[source,dest],{stdio:'inherit',windowsHide:true})
}
for(const file of ['LICENSE','THIRD_PARTY.md']){
  if(fs.existsSync(file))fs.copyFileSync(file,path.join(dest,file))
}
fs.writeFileSync(path.join(dest,'打开前请读.txt'),'\ufeff'+fs.readFileSync('使用说明.txt','utf8').replace(/\r?\n/g,'\r\n'))
console.log('已生成两份手册、使用说明和配套工程。')
