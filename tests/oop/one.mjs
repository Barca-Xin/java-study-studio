import {scaffold} from '../../src/guide-model.js'
import {catalog} from '../../src/oop/map.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
let ids=process.argv.slice(2)
if(!ids.length)ids=catalog.filter(c=>fs.existsSync('src/oop/'+c.id+'.js')).map(c=>c.id)
for(const id of ids){
 const q=(await import('../../src/oop/'+id+'.js')).default,t=q.guide,ss=t.steps,ls=ss.filter(s=>s.type==='lab')
 const ok=(b,m)=>assert.ok(b,id+' '+m)
 ok(q.id===id&&t.words.length>=3&&q.points.length>=3&&q.hints.length>=3,'课程细节')
 ok(ss.length>=7&&ls.length>=2&&ss.some(s=>s.live),'讲解步骤')
 ok(q.starter!==q.answer&&q.answer!==q.example.src,'区别练习')
 ok(t.faq.length>=2&&t.checks.length>=3&&t.reflect&&t.model,'问答')
 for(const t of [q.predict,q.review])ok(t.length===4&&t[1].length===3&&t[1][t[2]]&&t[3],'三项问题')
 for(const [i,s] of ss.entries()){
   ok(s.body&&s.body.split('~').length%2===1&&s.help&&s.title,'第 '+(i+1)+' 步正文')
   if(s.type==='choose')ok(s.prompt&&s.answers.filter(a=>a.ok).length===1&&s.answers.every(a=>a.value&&a.why),'辨析 '+i)
   if(s.type==='write')ok(s.prompt&&s.want&&s.want===s.want.trim()&&s.want.length<=260&&s.miss&&s.why,'推演 '+i)
   if(s.type==='lab')ok(s.initial!==s.solution&&s.solution.length<4000&&s.cases.length>0&&s.cases.length<=8,'练习 '+i)
 }
 for(const code of [q.example.src,q.starter,q.answer,...ss.filter(s=>s.live).map(s=>s.live.source),...ls.flatMap(l=>[scaffold(l.solution,l).source,scaffold(l.initial,l).source])]){
  ok(!/⟦|⟧|¦|__EDIT__|EDITBEGIN/.test(code)&&code.length<64000,'源码 '+code.slice(0,280))
 }
 ok(q.cases.length>=1&&q.cases.length<=8&&q.cases.every(c=>c.what&&typeof c.input==='string'&&typeof c.out==='string'),'测试')
 console.log(id,q.title,q.ref.cn,ss.length,ls.length,ss.reduce((a,v)=>a+v.body.length,0),JSON.stringify(t).length)
}
