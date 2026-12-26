import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {course, catalog} from '../src/oop/index.js'
import {challenges} from '../src/oop/challenges.js'
import {course as projects, chapters} from '../src/course.js'
import {classVersions} from '../src/oop/versions.js'
import {verifyRectangle} from '../src/oop/pixel-check.js'
import {mark, describe} from '../src/coach.js'
import {createRequire} from 'node:module'
import fs from 'node:fs'

const require=createRequire(import.meta.url)
const {split}=require('../shell/export.cjs')
const catalogCheck=spawnSync(process.execPath,['scripts/catalog.mjs','--check'],{stdio:'inherit',windowsHide:true})
assert.equal(catalogCheck.status,0,'课程地图')
for(const file of ['scripts/oop/audit.mjs','tests/records-v2.mjs','tests/ai-protocol.cjs','tests/documentation.mjs']){
  const child=spawnSync(process.execPath,[file],{stdio:'inherit',windowsHide:true})
  assert.equal(child.status,0,file)
}
for(const [key,items] of [['oop',course],['next',projects.filter(p=>Number(p.id.split('.')[0])>=5)]]){
  const expected=fs.readdirSync('src/'+key).filter(f=>/^\d+\.\d+\.js$/.test(f)).map(f=>f.slice(0,-3)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))
  assert.deepEqual(items.map(t=>t.id),expected,'请运行 node scripts/'+(key==='oop'?'oop/index':'index-next')+'.cjs 更新索引')
}
assert.equal(chapters.length,16)
assert.equal(projects.length,86)
assert.equal(classVersions.length,11)
assert.ok(catalog.every(item=>item.id&&item.title&&item.short&&!item.file))
for(const task of [...course,...challenges]){
  const inputs=new Set()
  for(const item of task.cases){
    assert.ok(!inputs.has(item.input),'重复用例 '+task.id)
    inputs.add(item.input)
    assert.ok(item.what && typeof item.out==='string',task.id)
  }
}
const multi=split(course.find(q=>q.id==='3.6').answer)
assert.deepEqual(multi.map(([f])=>f),['Main.java','Point.java','Rectangle.java'])
const fileCase=course.find(q=>q.id==='9.2').cases[0]
assert.equal(mark({out:fileCase.out,exit:0},fileCase),false)
assert.equal(mark({out:fileCase.out,lessonText:fileCase.file,exit:0},fileCase),true)
const image={width:240,height:150,data:new Uint8ClampedArray(240*150*4).fill(255)}
for(let y=50;y<95;y++)for(let x=20;x<100;x++){
  const k=(y*image.width+x)*4
  image.data[k+1]=200
  image.data[k+2]=0
}
assert.equal(verifyRectangle(image,'20 50'),'')
image.data[0]=0
assert.match(verifyRectangle(image,'20 50'),/0, 0/)
const step={line:1,thread:'main',stack:['Main.main()'],out:'',vars:{score:'60'}}
const result=describe({steps:[step],out:''},0,'else if (score > 60) System.out.println("OK");')
assert.ok(result.expression.includes('false'))
console.log('PASS 课程与挑战、讲解步骤、双路线索引、异常分支、文件检测、像素与模型协议')
